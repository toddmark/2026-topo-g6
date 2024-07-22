import CredentialDialog from "@/app/components/credential/dialog/index.vue";
import configDistributeService from "@/api/operation/configDistributeService";
import formDataService from "@/api/form/formDataService.js";
import RequestQueue from "@/utils/requestQueue";
import { timeoutPromise } from "@/utils/index";
import { getSelectedResourceIdList } from "../../utils/request";
import { getSelectResourceTableConfig } from "../../utils/config";
import { getResourceDialog, getCredentialDialog } from "./utils/config";
import { getColumnsInfo } from "../../utils/request";

export default {
  name: "SelectResource",
  components: { CredentialDialog },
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
      tableConfig: getSelectResourceTableConfig({ vm: this }),
      resourceDialog: getResourceDialog(),
      requestQueueIns: new RequestQueue({ concurrency: 1 }),
      testing: false,
      confirmBtnLoading: false,
      credentialDialog: getCredentialDialog(),
    };
  },
  mounted() {
    this.refresh();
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
        this.$message.warning("请选择资源");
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

      selection.forEach((item) => {
        item.channelSuccess = null;
      });

      await timeoutPromise();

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
                this.refresh();
              }
            })
            .finally(() => {
              if (index === selection.length - 1) {
                this.testing = false;
              }
            });
        };

        this.requestQueueIns.enqueue(requestPromiseFactory);
      });
    },
    refresh() {
      const selection = this.data.resourceSelection;
      // 触发dom更新，渲染测试结果
      this.data.resourceList = [...this.data.resourceList];
      this.$nextTick(() => {
        // 回显选中项
        selection.forEach((selectedRow) => {
          this.$refs.table.toggleRowSelection(selectedRow, true);
        });
      });
    },
    next() {
      if (this.testing) {
        return this.$message.warning("请等待测试完成");
      }

      const ifSomeHasBackupTask = this.data.resourceList.some(
        (item) => item._hasBackupTask
      );

      if (!ifSomeHasBackupTask) {
        return this.$message.warning(
          "必须存在备份任务的资源才可以执行配置恢复"
        );
      }

      const ifSomeChannelSuccess = this.data.resourceList.some(
        (item) => item.channelSuccess
      );

      if (!ifSomeChannelSuccess) {
        return this.$message.warning(
          "请先测试通道状态并且通道状态正常，再进入下一步"
        );
      }

      this.$emit("next");
    },
  },
};
