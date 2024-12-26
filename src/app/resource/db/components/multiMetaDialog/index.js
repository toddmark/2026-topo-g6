import RequestQueue from "@/utils/requestQueue";
import { export_json_to_excel } from "@/utils/Export2Excel";
import MetaResource from "@/app/components/meta/resource/index.vue";
import { queryLinks, deleteResource, createResource } from "../utils/request";
import { getTableConfig, getProcessCfg } from "./utils/config";

export default {
  name: "MultiMetaDialog",
  components: { MetaResource },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    list: {
      type: Array,
      default: () => [],
    },
    ignore: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      loading: false,
      processCfg: getProcessCfg(),
      cfmBtnLoading: false,
      form: { metaClass: "hikcam" },
      rules: {
        metaClass: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      tableConfig: getTableConfig({ vm: this }),
      value: [],
      // 查询链路队列
      linksQueue: new RequestQueue({ concurrency: 6 }),
      // 提交队列
      submitQueue: new RequestQueue({ concurrency: 1 }),
      // 提交链路队列
      submitLinksQueue: new RequestQueue({ concurrency: 1 }),
      ifShowTable: true,
    };
  },
  watch: {
    list: {
      handler() {
        this.init();
      },
      immediate: true,
    },
  },
  beforeDestroy() {
    this.linksQueue.resetQueue();
    this.submitQueue.resetQueue();
    this.submitLinksQueue.resetQueue();
  },
  methods: {
    async init() {
      this.loading = true;
      await this.queryLinks();
      this.loading = false;
      this.linksQueue.resetQueue();
    },
    // 请求节点的相关链路
    async queryLinks() {
      const value = JSON.parse(JSON.stringify(this.list));

      if (value.length === 0) {
        return Promise.resolve();
      }

      value.forEach((row) => {
        // 存入原来的资源类型
        row._originalMetaClass = row.metaClass;

        // 将请求放入查询链路队列
        this.linksQueue.enqueue(async () => {
          const { success, data, message } = await queryLinks({
            resourceId: row.id,
            vm: this,
          });

          if (success) {
            row._links = data;
            row._linksCount = String(data.length);
          } else {
            this.$errorTip(`链路读取失败: ${message}`);
          }
        });
      });

      await this.linksQueue.onQueueEmpty();

      this.value = value;
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => resolve(valid))
      );
    },
    async submit() {
      const valid = await this.validate();

      if (!valid) return;

      this.submitLinksQueue.resetQueue();
      this.submitQueue.resetQueue();
      this.processCfg = getProcessCfg();
      this.processCfg.loading = true;

      // 计数，响应的测试
      let responsedCount = 0;

      this.value.forEach((row, index) => {
        // 将每个提交队列
        this.submitQueue.enqueue(async () => {
          const resource = JSON.parse(JSON.stringify(row));

          // 重试时，如果已经删除成功，那么不用再次删除了
          if (row._deletingStatus !== "success") {
            // 先删除资源
            const dResult = await deleteResource({ resourceId: resource.id });
            if (dResult.success) {
              row._deletingStatus = "success";
            } else {
              row._nodeStatus = "fail";
              row._deletingStatus = "fail";
              this.refreshTable();

              this.processCfg = getProcessCfg();
              this.$errorTip(`删除失败: ${dResult.message}`);
              return { next: false };
            }
          }

          // 重试时，如果已经新增成功，那么不用再次删除了
          if (row._nodeStatus !== "success") {
            resource.id = null;
            resource.name = null;
            // 再创建资源
            const cResult = await createResource({ resource });
            if (cResult.success) {
              // 新增成功
              row._nodeStatus = "success";
              row._newId = cResult.data.id;
              row._newMetaClass = cResult.data.metaClass;
              this.refreshTable();
            } else {
              row._nodeStatus = "fail";
              this.refreshTable();

              this.processCfg = getProcessCfg();
              this.$errorTip(`创建失败: ${cResult.message}`);
              return { next: false };
            }
          }

          const links = row._links;

          // 如果节点相关的链路已经全部修改成功，那么不会再次新增链路
          if (row._linksStatus !== "success") {
            if (links.length > 0) {
              // 由于节点生成新的id，相关的链路也要更新响应的节点id
              links.forEach((linkRow) => {
                const link = JSON.parse(JSON.stringify(row));

                this.submitLinksQueue.enqueue(async () => {
                  if (linkRow._linksStatus !== "success") {
                    link.id = null;
                    link.name = null;

                    if (link.fromId == row.id) {
                      link.fromId = row._newId;
                      link.fromClass = row._newMetaClass;
                    }

                    if (link.toId == row.id) {
                      link.toId = row._newId;
                      link.toClass = row._newMetaClass;
                    }

                    const cLinkResult = await createResource({
                      resource: link,
                    });
                    if (cLinkResult.success) {
                      linkRow._linksStatus = "success";
                    } else {
                      linkRow._linksStatus = "fail";
                      // 新增链路失败，停止提交链路队列、停止提交队列
                      this.processCfg = getProcessCfg();
                      this.$errorTip(
                        `创建链路失败: ${cLinkResult.message}`
                      );
                      return { next: false };
                    }
                  }
                });
              });

              await this.submitLinksQueue.onQueueEmpty();

              row._linksStatus = links.every(
                (linkRow) => linkRow._linksStatus === "success"
              )
                ? "success"
                : "fail";

              this.refreshTable();
            } else {
              // 没有链路，当做成功处理
              row._linksStatus = "success";
            }
          }

          ++responsedCount;
          const total = this.value.length;

          this.processCfg.progress.percentage = +this.__toFixed({
            value: (responsedCount / total) * 100,
            fixed: 0,
          });

          // 执行到最后一个
          if (index === total - 1) {
            this.processCfg.text = "切换类型执行完成";
            this.processCfg.textDot = "false";
            // 计时器延迟一秒，为了显示100%
            setTimeout(() => {
              this.testing = false;
              this.processCfg.loading = false;
              this.$success("切换类型执行完成");
              this.close();
            }, 1000);
          }
        });
      });

      await this.submitQueue.onQueueEmpty();
    },
    async confirm() {
      this.cfmBtnLoading = true;
      await this.submit();
      this.cfmBtnLoading = false;
    },
    close() {
      this.$emit("close");
    },
    refreshTable() {
      this.ifShowTable = false;
      this.value = [...this.value];
      this.$nextTick(() => {
        this.ifShowTable = true;
      });
    },
    getStatusColor(status) {
      if (status === "success") {
        return "green-column";
      } else if (status === "fail") {
        return "red-column";
      }
    },
    getStatusText(status) {
      if (status === "success") {
        return "成功";
      } else if (status === "fail") {
        return "失败";
      }
    },
    exportLinks(row) {
      const { _links, ip } = row;
      const header = ["资源名称", "起点资源", "起点IP", "终点资源", "终点IP"]; // 表头
      // label、_from.label、fromIp、_to.label、toIp
      const data = _links.map((link) => {
        return [
          link.label,
          link._from?.label,
          link.fromIp,
          link._to?.label,
          link.toIp,
        ];
      });

      // 使用这个方法导出 Excel 文件
      export_json_to_excel({
        header,
        data,
        filename: `${ip}-关联链路`,
        autoWidth: true,
        bookType: "xlsx",
      });
    },
  },
};
