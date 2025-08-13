import RequestQueue from "@/utils/requestQueue";
import { export_json_to_excel } from "@/utils/Export2Excel";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import { queryLinks, deleteResource, createResource } from "../utils/request";
import { getTableConfig, getProcessCfg } from "./utils/config";

export default {
  name: "MultiMetaDialog",
  components: { resourceMeta },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    list: {
      type: Array,
      default: () => [],
    },
    // 忽略的资源类型
    ignore: {
      type: String,
      default: "",
    },
    // 资源类型下拉选项
    childFilter: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      loading: false,
      processCfg: getProcessCfg(),
      cfmBtnLoading: false,
      form: { metaClass: "" },
      rules: {
        metaClass: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      tableConfig: getTableConfig({ vm: this }),
      value: [],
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
    this.submitQueue.resetQueue();
    this.submitLinksQueue.resetQueue();
  },
  methods: {
    async init() {
      this.loading = true;
      await this.queryLinks();
      this.loading = false;
    },
    // 请求节点的相关链路
    async queryLinks() {
      const value = JSON.parse(JSON.stringify(this.list));

      if (value.length === 0) {
        return Promise.resolve();
      }

      const resourceIds = value.reduce((resourceIds, row) => {
        // 存入原来的资源类型
        row._originalMetaClass = row.metaClass;
        resourceIds.push(row.id);
        return resourceIds;
      }, []);

      const {
        success,
        data: allLinks,
        message,
      } = await queryLinks({
        resourceIds,
        vm: this,
      });

      value.forEach((row) => {
        if (success) {
          // 找到链路中存在当前节点的链路
          const links = JSON.parse(
            JSON.stringify(
              allLinks.filter((link) =>
                [link.fromId, link.toId].includes(row.id)
              )
            )
          );

          row._links = links;
          row._linksCount = String(row._links.length);
          row._queryLinksStatus = "success";
        } else {
          row._links = [];
          row._linksCount = String(row._links.length);
          row._queryLinksStatus = "fail";
        }
      });

      this.value = value;

      if (!success) {
        this.$errorTip(`链路读取失败 ${message ? message : ""}`);
      }
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => {
          const ifAllQueryLinkSuccess = this.value.every(
            (row) => row._queryLinksStatus === "success"
          );

          if (!ifAllQueryLinkSuccess) {
            this.$errorTip("存在查询链路失败的节点，请稍后再进行批量转换处理");
          }

          resolve(valid && ifAllQueryLinkSuccess);
        })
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
            console.log("删除节点 start", index);
            // 先删除资源
            const dResult = await deleteResource({ resourceId: resource.id });
            console.log("删除节点 end", index);
            if (dResult.success) {
              row._deletingStatus = "success";
            } else {
              row._nodeStatus = "fail";
              row._deletingStatus = "fail";
              this.refreshTable();

              this.processCfg = getProcessCfg();
              this.$errorTip(
                `删除失败 ${dResult.message ? dResult.message : ""}`
              );
              return { next: false, ifExecEmptyResolve: true };
            }
          }

          // 重试时，如果已经新增成功，那么不用再次删除了
          if (row._nodeStatus !== "success") {
            resource.id = null;
            resource.name = null;
            resource.metaClass = this.form.metaClass;
            resource.manufacturer = this.__translateByEnum(
              "meta_2_manufacturer",
              resource.metaClass
            );
            console.log("新增节点 start", index);
            // 再创建资源
            const cResult = await createResource({ resource });
            console.log("新增节点 end", index);
            if (cResult.success) {
              // 新增成功
              row._nodeStatus = "success";
              row._newId = cResult.data.id;
              row._newMetaClass = cResult.data.metaClass;

              // 新增节点成功，检查当前列表中的每个节点的links，如果包含了原id，那么更新为新增节点的id
              this.value.forEach((item) => {
                item._links.forEach((link) => {
                  if (link.fromId == row.id) {
                    link.fromId = row._newId;
                    link.fromClass = row._newMetaClass;
                  }

                  if (link.toId == row.id) {
                    link.toId = row._newId;
                    link.toClass = row._newMetaClass;
                  }
                });
              });

              this.refreshTable();
            } else {
              row._nodeStatus = "fail";
              this.refreshTable();

              this.processCfg = getProcessCfg();
              this.$errorTip(
                `创建失败 ${
                  cResult.message ? cResult.message : ""
                }，建议导出失败项的链路数据，否则可能出现链路丢失`
              );
              return { next: false, ifExecEmptyResolve: true };
            }
          }

          const links = row._links;

          // 如果节点相关的链路已经全部修改成功，那么不会再次新增链路
          if (row._linksStatus !== "success") {
            if (links.length > 0) {
              // 由于节点生成新的id，相关的链路也要更新响应的节点id
              links.forEach((linkRow, index) => {
                const link = JSON.parse(JSON.stringify(linkRow));

                this.submitLinksQueue.enqueue(async () => {
                  if (linkRow._linksStatus !== "success") {
                    link.id = null;
                    link.name = null;

                    console.log("新增链路 start", index);
                    const cLinkResult = await createResource({
                      resource: link,
                    });
                    console.log("新增链路 end", index);
                    if (cLinkResult.success) {
                      // 新建链路成功
                      linkRow._linksStatus = "success";
                    } else {
                      linkRow._linksStatus = "fail";
                      // 新增链路失败，停止提交链路队列、停止提交队列
                      this.processCfg = getProcessCfg();
                      this.$errorTip(
                        `创建链路失败 ${
                          cLinkResult.message ? cLinkResult.message : ""
                        }，建议先导出失败项的链路数据，否则可能出现链路丢失`
                      );
                      return { next: false, ifExecEmptyResolve: true };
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
            } else {
              // 没有链路，当做成功处理
              row._linksStatus = "success";
            }

            this.refreshTable();

            // 链路转换失败，停止
            if (row._linksStatus === "fail") {
              this.processCfg = getProcessCfg();
              return { next: false, ifExecEmptyResolve: true };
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
    handleSortChange(sort, type) {
      const { column: prop, order } = sort;
      this.value.sort(this.compare(prop, order));
    },
    compare(propertyName, sort) {
      return function (obj1, obj2) {
        var value1 = obj1[propertyName];
        var value2 = obj2[propertyName];
        if (typeof value1 === "string" && typeof value2 === "string") {
          const res = value1.localeCompare(value2, "zh");
          return sort === "asc" ? res : -res;
        } else {
          if (value1 <= value2) {
            return sort === "asc" ? -1 : 1;
          } else if (value1 > value2) {
            return sort === "asc" ? 1 : -1;
          }
        }
      };
    },
  },
};
