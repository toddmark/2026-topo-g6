import newDeviceDervice from "@/api/monitor/newDeviceDervice";
import ImportedLog from "@/app/components/resource/imported/log/index.vue";
import RequestQueue from "@/utils/requestQueue";
import { getObject, getNumber, getString } from "@/utils/index";
import SelectTopoDialog from "../SelectTopoDialog/index.vue";
import {
  getTableConfig,
  getSelectTopoDialogCfg,
  getProgressingCfg,
} from "./utils/config";
import {
  isLinkMeta,
  canBeAdded,
  canBeDeleted,
  canBeIgnored,
} from "./utils/index";
import { queryPage } from "./utils/request";

export default {
  name: "NewDeviceDialog",
  components: { SelectTopoDialog, ImportedLog },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      loading: false,
      progressingCfg: getProgressingCfg(),
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      selectTopoDialogCfg: getSelectTopoDialogCfg(),
      requestQueueIns: new RequestQueue({ concurrency: 1 }),
      selectedTab: "deviceList",
    };
  },
  mounted() {
    this.loading = true;

    this.$nextTick(() => {
      this.refreshPage();
    });
  },
  beforeDestroy() {
    this.requestQueueIns.resetQueue();
  },
  methods: {
    close() {
      this.$emit("close");
    },
    async loadPage(config) {
      const { success, message, page, total } = await queryPage({ config });

      this.loading = false;

      if (!success) {
        return this.$errorTip(message);
      }

      this.page = page;
      this.$set(this.tableConfig, "total", total);
    },
    openSelectTopoDialog(params = {}) {
      const { selection } = params;
      this.selectTopoDialogCfg.visible = true;
      this.selectTopoDialogCfg.selection = selection;
    },
    closeSelectTopoDialog() {
      this.selectTopoDialogCfg = getSelectTopoDialogCfg();
    },
    execAddQueue(params = {}) {
      const { topologyList = [], selection = [] } = params;

      // 计数，响应的测试
      let responsedCount = 0;
      this.progressingCfg = getProgressingCfg();
      this.progressingCfg.loading = true;
      const batchResult = {
        fail: 0,
        message: [],
        success: 0,
      };

      selection.forEach((item, index) => {
        const { id } = item;
        const requestPromiseFactory = () => {
          return newDeviceDervice
            .importNewDeviceToDB({ id, topologyList })
            .then((res) => {
              if (res.status === 200) {
                batchResult.success += 1;
              } else {
                batchResult.fail += 1;
                batchResult.message.push(res.message);
              }
            })
            .catch((err) => {
              batchResult.fail += 1;
            })
            .finally(() => {
              ++responsedCount;
              const total = selection.length;

              this.progressingCfg.progress.percentage = +this.__toFixed({
                value: (responsedCount / total) * 100,
                fixed: 0,
              });

              // 执行到最后一个
              if (index === total - 1) {
                this.progressingCfg.text = "执行入库完成";
                this.progressingCfg.textDot = "false";
                // 计时器延迟一秒，为了显示100%
                setTimeout(() => {
                  this.progressingCfg.loading = false;

                  batchResult.message = Array.from(
                    new Set(batchResult.message)
                  ).join(",");

                  this.$batchResult({
                    data: batchResult,
                    type: "入库",
                    resultParams: { title: "结果" },
                  });
                }, 1000);
              }
            });
        };

        this.requestQueueIns.enqueue(requestPromiseFactory);
      });
    },
    // 设备入库
    addDevice(params = {}) {
      this.closeSelectTopoDialog();
      const { topologyList, selection } = params;
      this.execAddQueue({ topologyList, selection });
    },
    // 链路入库
    async addLink(args = {}) {
      const { action } = await this.$commonHiteConfirm({
        text: "是否需要将链路入库?",
      });

      if (action !== "confirm") return;

      const { selection = [] } = args;
      this.execAddQueue({ selection });
    },
    async add(args = {}) {
      const { selection = [] } = args;

      if (selection.length === 0) {
        return this.$warn("请选择设备");
      }

      const ifSomeCantBeAdded = selection.some((row) => !canBeAdded(row));

      if (ifSomeCantBeAdded) {
        return this.$warn("请选择未确认的设备再进行入库");
      }

      // 选择的全都是链路
      const ifAllLink = selection.every((row) => isLinkMeta(row));

      if (ifAllLink) {
        this.addLink({ selection });
        return;
      }

      // 如果选择了link，提示link不能和设备混合批量入库
      const ifIncludeLink = selection.some((row) => isLinkMeta(row));

      if (ifIncludeLink) {
        return this.$warn("链路与设备不能同时批量入库");
      }

      // 设备入库，ps：设备入库可以选择拓扑图
      this.openSelectTopoDialog({ selection });
    },
    singleAdd(row) {
      this.add({ selection: [row] });
    },
    batchAdd() {
      const selection = this.$refs.newDeviceTable.getSelection();
      this.add({ selection });
    },
    async execDeleteQuene(params = {}) {
      const { selection = [], title = "" } = params;
      const { action } = await this.$commonHiteConfirm({
        text: `确认要${title}吗？`,
      });

      if (action !== "confirm") return;

      // 计数，响应的测试
      let responsedCount = 0;
      this.progressingCfg = getProgressingCfg({
        text: `正在进行${title}操作，请不要关闭弹窗`,
      });
      this.progressingCfg.loading = true;
      const batchResult = {
        fail: 0,
        message: [],
        success: 0,
      };

      selection.forEach((item, index) => {
        const { id } = item;
        const requestPromiseFactory = () => {
          return newDeviceDervice
            .deleteNewDevice(id)
            .then((res) => {
              if (res.status === 200) {
                const resData = getObject(res.data);
                const success = getNumber(resData.success);
                const fail = getNumber(resData.fail);
                const message = getString(resData.message);
                batchResult.success += success;
                batchResult.fail += fail;

                if (message !== "success" && message !== "") {
                  batchResult.message.push(message);
                }
              } else {
                batchResult.fail += 1;
                batchResult.message.push(res.message);
              }
            })
            .catch((err) => {
              batchResult.fail += 1;
            })
            .finally(() => {
              ++responsedCount;
              const total = selection.length;

              this.progressingCfg.progress.percentage = +this.__toFixed({
                value: (responsedCount / total) * 100,
                fixed: 0,
              });

              // 执行到最后一个
              if (index === total - 1) {
                this.progressingCfg.text = `${title}执行完成`;
                this.progressingCfg.textDot = "false";
                // 计时器延迟一秒，为了显示100%
                setTimeout(() => {
                  this.progressingCfg.loading = false;

                  batchResult.message = Array.from(
                    new Set(batchResult.message)
                  ).join(",");

                  this.$batchResult({
                    data: batchResult,
                    type: title,
                    resultParams: { title: "结果" },
                  });
                }, 1000);
              }
            });
        };

        this.requestQueueIns.enqueue(requestPromiseFactory);
      });
    },
    del(args = {}) {
      const { selection = [] } = args;

      if (selection.length === 0) {
        return this.$warn("请选择设备");
      }

      const ifSomeCantBeDeleted = selection.some((row) => !canBeDeleted(row));

      if (ifSomeCantBeDeleted) {
        return this.$warn("请选择已确认的设备再进行删除");
      }

      this.execDeleteQuene({ selection, title: "删除" });
    },
    singleDel(row) {
      this.del({ selection: [row] });
    },
    batchDel() {
      const selection = this.$refs.newDeviceTable.getSelection();
      this.del({ selection });
    },
    ignore(args = {}) {
      const { selection = [] } = args;

      if (selection.length === 0) {
        return this.$warn("请选择设备");
      }

      const ifSomeCantBeIgnored = selection.some((row) => !canBeIgnored(row));

      if (ifSomeCantBeIgnored) {
        return this.$warn("请选择未确认的设备再进行隐藏");
      }

      this.execDeleteQuene({ selection, title: "隐藏" });
    },
    singleIgnore(row) {
      this.ignore({ selection: [row] });
    },
    batchIgnore() {
      const selection = this.$refs.newDeviceTable.getSelection();
      this.ignore({ selection });
    },
    refreshPage() {
      this.$refs.newDeviceTable.reloadData();
    },
    handleTabClick(ins) {
      if (this.selectedTab === "importedLog") {
        const importedLogRef = this.$refs.importedLog;

        if (importedLogRef) {
          importedLogRef.refresh();
        }
      }
    },
  },
};
