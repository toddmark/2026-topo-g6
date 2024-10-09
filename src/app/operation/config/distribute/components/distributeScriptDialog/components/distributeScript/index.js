import configDistributeService from "@/api/operation/configDistributeService";
import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import RequestQueue from "@/utils/requestQueue";
import { timeoutPromise, getObject } from "@/utils/index";
import { getDistributeScriptTableConfig } from "../../utils/config";

export default {
  name: "DistributeScript",
  components: { MonacoEditor },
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
      tableConfig: getDistributeScriptTableConfig({ vm: this }),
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

      await timeoutPromise();

      selection.forEach((item, index) => {
        const { config, ip, label, metaClass, id } = item;
        const data = {
          config,
          ip,
          label,
          metaClass,
          resourceId: id,
          type: "script",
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
              if (index === selection.length - 1) {
                this.executing = false;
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
