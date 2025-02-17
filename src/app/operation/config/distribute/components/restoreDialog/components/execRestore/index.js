import configDistributeService from "@/api/operation/configDistributeService";
import RequestQueue from "@/utils/requestQueue";
import { timeoutPromise, getObject } from "@/utils/index";
import { getExecRestoreTableConfig } from "../../utils/config";
import { getBatchCfg } from "./utils/config";

export default {
  name: "ExecRestore",
  props: {
    data: {
      type: Object,
      default: () => ({
        resourceList: [],
      }),
    },
  },
  data() {
    return {
      batchCfg: getBatchCfg(),
      tableConfig: getExecRestoreTableConfig({ vm: this }),
      backupStatusTrans: {
        success: "成功",
        fail: "失败",
        waiting: "等待中",
      },
      sendStatusTrans: {
        success: "完成",
        fail: "失败",
        waiting: "等待中",
      },
      requestQueueIns: new RequestQueue({ concurrency: 1 }),
      executing: false,
    };
  },
  created() {
    this.data.resourceList = this.data.resourceList.map((item) => {
      item._backupStatus = "waiting";
      item._sendStatus = "waiting";
      return item;
    });

    this.batchExec();
  },
  beforeDestroy() {
    this.requestQueueIns.resetQueue();
  },
  methods: {
    getStatusColor(status) {
      if (status) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getStateColor(state) {
      if (state === "success") {
        return "green-column";
      } else if (state === "fail") {
        return "red-column";
      } else {
        return "yellow-column";
      }
    },
    prev() {
      this.$emit("prev");
    },
    async next() {
      this.$emit("next");
    },
    async batchExec() {
      if (this.executing) return;

      const selection = this.data.resourceList;

      if (selection.length === 0) return;

      this.executing = true;
      this.batchCfg = getBatchCfg();
      this.batchCfg.loading = true;

      await timeoutPromise();

      // 计数，响应的测试
      let responsedCount = 0;

      selection.forEach((item, index) => {
        const { config, ip, label, metaClass, id, taskKey } = item;
        const data = {
          config,
          taskKey,
          ip,
          label,
          metaClass,
          resourceId: id,
          type: "restore",
        };
        const requestPromiseFactory = () => {
          return configDistributeService
            .execScript(data)
            .then((res) => {
              const result = res.status === 200;
              const data = getObject(res.data);
              const {
                afterRunningConfig,
                beforeRunningConfig,
                beforeStartupConfig,
              } = data;
              item._backupStatus = result ? "success" : "fail";
              item._sendStatus = result ? "success" : "fail";
              item.afterRunning = afterRunningConfig || "";
              item.beforeRunning = beforeRunningConfig || "";
              item.beforeStartup = beforeStartupConfig || "";
              this.refresh();
            })
            .catch((err) => {
              console.error(err);
              item._backupStatus = "fail";
              item._sendStatus = "fail";
              this.refresh();
            })
            .finally(() => {
              ++responsedCount;
              const total = selection.length;

              this.batchCfg.progress.percentage = +this.__toFixed({
                value: (responsedCount / total) * 100,
                fixed: 0,
              });

              // 执行到最后一个
              if (index === total - 1) {
                this.batchCfg.text = "下发操作完成";
                this.batchCfg.textDot = "false";
                // 计时器延迟一秒，为了显示100%
                setTimeout(() => {
                  this.executing = false;
                  this.batchCfg.loading = false;
                  this.$success("下发操作完成，请查看下发状态");
                  setTimeout(() => {
                    this.$commonHiteConfirm({
                      text: "恢复成功后需重启交换机",
                      showCancelButton: false,
                    });
                  }, 500);
                }, 1000);
              }
            });
        };

        this.requestQueueIns.enqueue(requestPromiseFactory);
      });
    },
    refresh() {
      // 触发dom更新，渲染测试结果
      const resourceList = [...this.data.resourceList];
      this.data.resourceList = [];
      this.$nextTick(() => {
        // 触发dom更新，渲染测试结果
        this.data.resourceList = [...resourceList];
      });
    },
  },
};
