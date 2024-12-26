import RequestQueue from "@/utils/requestQueue";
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
      tableConfig: getTableConfig(),
      value: [],
      // 查询链路队列
      linksQueue: new RequestQueue({ concurrency: 6 }),
      // 提交队列
      submitQueue: new RequestQueue({ concurrency: 1 }),
      // 提交链路队列
      submitLinksQueue: new RequestQueue({ concurrency: 1 }),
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
    this.linksQueue.destory();
    this.submitQueue.destory();
    this.submitLinksQueue.destory();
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

      this.processCfg = getProcessCfg();
      this.processCfg.loading = true;

      // 计数，响应的测试
      let responsedCount = 0;

      const value = JSON.parse(JSON.stringify(this.value));

      value.forEach((row, index) => {
        // 将每个提交队列
        this.submitQueue.enqueue(async () => {
          const resource = JSON.parse(JSON.stringify(row));
          const links = resource._links;

          // 先删除资源
          const dResult = await deleteResource({ resourceId: resource.id });
          if (!dResult.success) {
            // 删除失败，停止并清空队列
            this.submitQueue.resetQueue();
            return this.$errorTip(`删除失败: ${dResult.message}`);
          }

          resource.id = null;
          resource.name = null;
          // 再创建资源
          const cResult = await createResource({ resource });
          if (!cResult.success) {
            // 创建失败，停止并清空队列
            this.submitQueue.resetQueue();
            return this.$errorTip(`创建失败: ${cResult.message}`);
          }

          // 创建成功
          row.status = "success";

          if (links.length > 0) {
            const id = cResult.data.id;

            // 由于节点生成新的id，相关的链路也要更新响应的节点id
            links.forEach((link) => {
              this.submitLinksQueue.enqueue(async () => {
                link.id = null;
                link.name = null;

                if (link.fromId == row.id) {
                  link.fromId = id;
                  link.fromClass = cResult.metaClass;
                }

                if (link.toId == row.id) {
                  link.toId = id;
                  link.toClass = cResult.metaClass;
                }

                const cLinkResult = await createResource({ resource: link });
                if (!cLinkResult.success) {
                  // 新增链路失败，停止提交链路队列、停止提交队列
                  this.submitLinksQueue.resetQueue();
                  this.submitQueue.resetQueue();
                  return this.$errorTip(`创建链路失败: ${cLinkResult.message}`);
                }
              });
            });

            await this.submitLinksQueue.onQueueEmpty();
          }

          ++responsedCount;
          const total = value.length;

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
      this.cfmLoading = true;
      await this.submit();
      this.cfmLoading = false;
    },
    close() {
      this.$emit("close");
    },
  },
};
