import CredentialDialog from "@/app/components/credential/dialog/index.vue";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import configDistributeService from "@/api/operation/configDistributeService";
import formDataService from "@/api/form/formDataService.js";
import RequestQueue from "@/utils/requestQueue";
import { timeoutPromise } from "@/utils/index";
import { getSelectedResourceIdList } from "../../utils/request";
import { getSelectResourceTableConfig } from "../../utils/config";
import { getColumnsInfo } from "../../utils/request";
import {
  getResourceDialog,
  getCredentialDialog,
  getTestingCfg,
} from "./utils/config";

export default {
  name: "SelectResource",
  components: { CredentialDialog, resourceMeta },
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
      requestQueueIns: new RequestQueue({ concurrency: 1 }),
      testing: false,
      confirmBtnLoading: false,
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
      this.resourceDialog.loading = true;

      const meta = "Resource";
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");
      const currentSelectedResourceIds = this.data.resourceList.map(
        (item) => item.id
      );
      getColumnsInfo({
        vm: this,
        formName,
        currentSelectedResourceIds,
      })
        .then(() => {
          this.resourceDialog.config.columns =
            this.resourceDialog.config.columns.map((column) => {
              if (column.name === "metaClass") {
                column.search = false;
              }

              return column;
            });
          this.$refs.resourceTableInDialog.reloadData();
        })
        .catch((err) => {
          this.$error(err);
        })
        .finally(() => {
          this.resourceDialog.loading = false;
        });
    },
    loadPage(config) {
      let model = JSON.parse(JSON.stringify(config));
      let meta = "network";
      let formName = this.__getMetaForm(meta, "RESOURCE", "config");
      if (formName == null || formName == "") {
        return;
      }
      const currentSelectedResourceIds = this.data.resourceList.map(
        (item) => item.id
      );

      model.filters = this.__andFilter(model.filters, {
        column: "id",
        comparison: "N_I",
        params: currentSelectedResourceIds,
      });

      model.filters = this.__andFilter(model.filters, {
        column: "metaClass",
        comparison: "EQ",
        params: this.resourceDialog.metaClass,
      });

      formDataService.page(formName, model, meta).then((res) => {
        if (res.status == 200) {
          this.resourceDialog.page = res.data.rows;
          this.resourceDialog.config.total = res.data.total;
        } else {
          this.$error("读取失败", res.message);
        }
      });
    },
    async confirmSelect() {
      let selection = this.$refs.resourceTableInDialog
        .getSelection()
        .map((item) => {
          item.resourceLabel = item.label;
          return item;
        });

      if (selection.length === 0) {
        return this.$message.warning("请选择资源");
      }

      this.confirmBtnLoading = true;
      const { selectedResourceIdList } = await getSelectedResourceIdList();
      const backupResourceMap = selectedResourceIdList.reduce(
        (idMap, resourceId) => {
          idMap.set(resourceId, true);
          return idMap;
        },
        new Map()
      );

      selection = selection.map((item) => {
        if (backupResourceMap.has(item.id)) {
          item._hasBackupTask = true;
        }

        return item;
      });

      this.confirmBtnLoading = false;

      this.data.resourceList = [...this.data.resourceList, ...selection];

      this.closeSelect();
    },
    closeSelect() {
      this.resourceDialog = getResourceDialog({ vm: this });
    },
    selectResourceChange(selection) {
      this.data.resourceSelection = selection;
    },
    openCredentialDialog(row) {
      this.credentialDialog.visible = true;
      this.credentialDialog.resourceId = row.id;
    },
    closeCredentialDialog() {
      this.credentialDialog = getCredentialDialog();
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
    async batchTest() {
      if (this.testing) return;

      const selection = this.data.resourceSelection;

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
              if (index === total - 1) {
                this.testingCfg.text = "测试完成";
                this.testingCfg.textDot = "false";
                // 计时器延迟一秒，为了显示100%
                setTimeout(() => {
                  this.testing = false;
                  this.testingCfg.loading = false;
                  this.$success("测试完成，请查看测试结果");
                }, 1000);
              }
            });
        };

        this.requestQueueIns.enqueue(requestPromiseFactory);
      });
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
