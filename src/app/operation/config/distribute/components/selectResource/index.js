import CredentialDialog from "@/app/components/credential/dialog/index.vue";
import configDistributeService from "@/api/operation/configDistributeService";
import RequestQueue from "@/utils/requestQueue";
import { timeoutPromise, getObject } from "@/utils/index";
import { getSelectResourceTableConfig } from "../distributeScriptDialog/utils/config";
import SelectResourceDialog from "../selectResourceDialog/index.vue";
import {
  getResourceDialog,
  getCredentialDialog,
  getTestingCfg,
  getCredentialsSwitch,
} from "./utils/config";

export default {
  name: "SelectResource",
  components: { CredentialDialog, SelectResourceDialog },
  props: {
    data: {
      type: Object,
      default: () => ({
        resourceList: [],
        resourceSelection: [],
      }),
    },
  },
  data() {
    return {
      testingCfg: getTestingCfg(),
      tableConfig: getSelectResourceTableConfig({ vm: this }),
      resourceDialog: getResourceDialog(),
      requestQueueIns: new RequestQueue({ concurrency: 6 }),
      testing: false,
      confirmBtnLoading: false,
      credentialsSwitch: getCredentialsSwitch(),
      credentialDialog: getCredentialDialog(),
    };
  },
  computed: {
    selectedMetaClass() {
      if (this.data.resourceList.length === 0) {
        return "";
      } else {
        return this.data.resourceList[0].metaClass;
      }
    },
    selectedResIds() {
      return this.data.resourceList.map((item) => item.id);
    },
  },
  mounted() {
    this.refresh();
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
    getMonitorStateColor(status) {
      if (status == "1") {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getWorkingStateColor(status) {
      if (status == "online") {
        return "online-color";
      } else if (status == "offline") {
        return "offline-color";
      } else {
        return "unknown-color";
      }
    },
    openResourceDialog() {
      this.resourceDialog.show = true;
    },
    async confirmSelect({ selection }) {
      this.data.resourceList = [...this.data.resourceList, ...selection];

      // const { action } = await this.$commonHiteConfirm({
      //   text: "要测试当前添加的数据吗?",
      // });
      // if (action === "cancel") return;

      this.batchTest({ selection });
    },
    closeSelect() {
      this.resourceDialog = getResourceDialog();
    },
    selectResourceChange(selection) {
      this.data.resourceSelection = selection;
    },
    openCredentialDialog(row) {
      this.credentialDialog.visible = true;
      this.credentialDialog.resourceId = row.id;
      this.credentialDialog.metaClass = row.metaClass;
      this.credentialDialog.ip = row.ip;
      this.credentialDialog.resource = row;
    },
    closeCredentialDialog() {
      this.credentialDialog = getCredentialDialog();
    },
    confirmCredential({ selectedProtocol }) {
      this.credentialDialog.resource.selectedCredential = selectedProtocol;
      this.batchTest({ selection: [this.credentialDialog.resource] });
      this.closeCredentialDialog();
    },
    async handleResourceMetaChange(val) {
      if (this.selectedMetaClass && this.selectedMetaClass != val) {
        this.$warn("仅限同一资源类型，不支持跨资源类型选择");
        this.$nextTick(() => {
          this.resourceDialog.metaClass = this.selectedMetaClass;
        });
      } else {
        this.$refs.resourceTableInDialog.reloadData();
      }
    },
    afterFilteredTree({ firstLeafNode }) {
      if (firstLeafNode == null) return;

      if (this.selectedMetaClass) {
        this.resourceDialog.metaClass = this.selectedMetaClass;
      } else {
        this.resourceDialog.metaClass = firstLeafNode.name;
      }
    },
    deleteItem(ids) {
      // const { action } = await this.$commonHiteConfirm({ text: "确认删除吗?" });
      // if (action === "cancel") return;
      this.data.resourceList = this.data.resourceList.filter((item) => {
        return !ids.includes(item.id);
      });
      this.data.resourceSelection = [];
    },
    async singleDel(row) {
      this.deleteItem([row.id]);
    },
    async batchDel() {
      const selection = this.data.resourceSelection;

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量删除",
          type: "warning",
        });
        return;
      }

      this.deleteItem(selection.map((item) => item.id));
    },
    async handleTest() {
      let selection = this.data.resourceSelection;

      if (selection.length === 0) {
        if (this.data.resourceList.length > 0) {
          const { action } = await this.$commonHiteConfirm({
            text: "要测试全部数据吗?",
          });
          if (action === "cancel") return;
          selection = this.data.resourceList;
        }
      }

      this.batchTest({ selection });
    },
    async batchTest(args = {}) {
      if (this.testing) return;

      const { selection = [] } = args;

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条数据，再批量测试",
          type: "warning",
        });
        return;
      }

      this.testing = true;
      this.testingCfg = getTestingCfg();
      this.testingCfg.loading = true;

      selection.forEach((item) => {
        item.channelSuccess = null;
      });

      await timeoutPromise();

      // 计数，响应的测试
      let responsedCount = 0;

      selection.forEach((item, index) => {
        const data = {
          resourceId: item.id,
          ip: item.ip,
          metaClass: item.metaClass,
        };
        const requestPromiseFactory = () => {
          return configDistributeService
            .getChannelStatus(data)
            .then((res) => {
              if (res.status === 200) {
                item.channelSuccess = Boolean(res.data);
              } else {
                item.channelSuccess = false;
              }
              this.refresh();
            })
            .catch((err) => {
              item.channelSuccess = false;
              this.refresh();
              console.error(err);
            })
            .finally(() => {
              ++responsedCount;
              const total = selection.length;

              this.testingCfg.progress.percentage = +this.__toFixed({
                value: (responsedCount / total) * 100,
                fixed: 0,
              });

              // 执行到最后一个
              if (responsedCount === total) {
                this.testingCfg.text = "测试完成";
                this.testingCfg.textDot = "false";
                // 计时器延迟一秒，为了显示100%
                setTimeout(() => {
                  this.testing = false;
                  this.testingCfg.loading = false;
                  this.$success("测试完成，请查看通道状态");
                }, 1000);
              }
            });
        };

        this.requestQueueIns.enqueue(requestPromiseFactory);
      });
    },
    getSelectedCredentialVal({ data }) {
      const { credential, protocol } = getObject(data.row.selectedCredential);
      return protocol && credential ? `${protocol}: ${credential}` : "";
    },
    refresh() {
      const selection = this.data.resourceSelection;
      // 触发dom更新，渲染测试结果
      const resourceList = [...this.data.resourceList];
      this.data.resourceList = [];
      this.$nextTick(() => {
        if (this.$refs.table) {
          // 回显选中项
          selection.forEach((selectedRow) => {
            this.$refs.table.toggleRowSelection(selectedRow, true);
          });
        }
        // 触发dom更新，渲染测试结果
        this.data.resourceList = [...resourceList];
      });
    },
    next() {
      if (this.testing) {
        return this.$message.warning("请等待测试完成");
      }

      this.$emit("next");
    },
  },
};
