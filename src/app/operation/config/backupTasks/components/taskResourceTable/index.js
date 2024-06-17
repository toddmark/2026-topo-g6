import { cloneDeep } from "lodash";
import configBackupRuleService from "@/api/operation/configBackupRuleService";
import resourceService from "@/api/cmdb/resourceService";
import formDataService from "@/api/form/formDataService.js";
import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import { getArray, timeoutPromise } from "@/utils/index";
import RequestQueue from "@/utils/requestQueue";
import { getResourceDialog, getConfigFileDialog } from "./utils/config";
import { getColumnsInfo } from "./utils/request";

export default {
  name: "TaskResourceTable",
  components: { MonacoEditor },
  model: {
    prop: "value",
    event: ["change"],
  },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
    showSelection: {
      type: Boolean,
      default: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    originResourceIds: {
      type: Array,
      default: () => [],
    },
    maxHeight: {
      type: Number,
      default: 380,
    },
  },
  data() {
    return {
      tableData: [],
      checkAll: {
        ssh: false,
        telnet: false,
        snmp: false,
        tftp: false,
      },
      disableAll: {
        tftp: true,
      },
      indeterminate: {
        ssh: false,
        telnet: false,
        snmp: false,
        tftp: false,
      },
      resourceSelection: [],
      resourceDialog: getResourceDialog(),
      configFileDialog: getConfigFileDialog(),
      requestQueueIns: new RequestQueue({ concurrency: 1 }),
      testing: false,
    };
  },
  watch: {
    value: {
      handler(val) {
        val = getArray(val);
        const idMap = this.tableData.reduce((idMap, item) => {
          idMap.set(item.resourceId, true);
          return idMap;
        }, new Map());

        const newValue = val.filter(({ id }) => !idMap.has(id));

        // 存在新的id，请求info
        if (newValue.length > 0) {
          this.get(val);
        }
      },
      immediate: true,
    },
  },
  methods: {
    async get(val) {
      const resourceItems = val.map((item) => {
        return { ...item };
      });

      const originResourceList = await resourceService
        .topoPeek(resourceItems)
        .then((res) => {
          let originResourceList = [];
          if (res.status === 200) {
            originResourceList = getArray(res.data).map((item) => {
              const { id, label, ip, manufacturer, model } = item;
              return { id, label, ip, manufacturer, model };
            });
          }

          return originResourceList;
        })
        .catch((err) => {
          console.error(err);
          return [];
        });

      const idMap = originResourceList.reduce((idMap, item) => {
        idMap.set(item.id, item);
        return idMap;
      }, new Map());

      this.tableData = val.map((item) => {
        const originResource = idMap.get(item.resourceId) || {};
        const newItem = { ...item, ...originResource };

        newItem.ssh = Boolean(newItem.ssh);
        newItem.telnet = Boolean(newItem.telnet);
        newItem.snmp = Boolean(newItem.snmp);
        newItem.tftp = Boolean(newItem.tftp);
        newItem._disabled = newItem._disabled || { tftp: true };

        return newItem;
      });

      this.setHeaderCheckboxStatus({ list: this.tableData });
    },
    headerOperate(type) {
      console.log(type);
    },
    handleCheckAllChange(data) {
      const {
        scope: {
          column: { property },
        },
        value,
      } = data;

      this.tableData.forEach((row) => {
        this.setItemCheck({ row, property, value });
      });

      this.$emit("check-all-change", { property, value });
      this.$emit("change", [...this.tableData]);
    },
    handleCheckChange(data) {
      const { scope, value } = data;
      const {
        column: { property },
        row,
      } = scope;

      this.setItemCheck({ row, property, value });

      this.$emit("change", [...this.tableData]);
    },
    // property: view update delete
    setItemCheck({ row, property, value, effectOthers = true }) {
      row[property] = value;

      const list = this.tableData;
      const checkedCount = list.filter((row) => {
        return row[property];
      }).length;
      const checkedSSHorTelnetCount = list.filter((row) => {
        return row.ssh || row.telnet;
      }).length;

      const ifCheckAll = checkedCount > 0 && checkedCount === list.length;
      const ifIndeterminate = checkedCount > 0 && checkedCount < list.length;
      const ifCheckAllBeforeTftp =
        checkedSSHorTelnetCount > 0 && checkedSSHorTelnetCount === list.length;

      this.checkAll[property] = ifCheckAll;
      this.indeterminate[property] = ifIndeterminate;

      if (!effectOthers) return;

      // 选中ssh或telnet时，判断之前选择的是否是snmp，是则需要将tftp取消选中
      if (["ssh", "telnet"].includes(property)) {
        const snmpValue = row.snmp;

        if (snmpValue) {
          this.setItemCheck({ row, property: "tftp", value: false });
        }
      }

      // 选中ssh或telnet或snmp
      if (property !== "tftp") {
        // 选中ssh或telnet或snmp
        if (value) {
          // 那么其他列取消选中
          ["ssh", "telnet", "snmp"].forEach((type) => {
            // 其他列取消选中
            if (property !== type) {
              this.setItemCheck({
                row,
                property: type,
                value: false,
                effectOthers: false,
              });
            }
          });
        } else {
          // 取消选中ssh或telnet或snmp，那么tftp也取消选中
          this.setItemCheck({
            row,
            property: "tftp",
            value: false,
          });
        }
      }

      // 如果选中的是snmp，那么TFTP必须勾选
      if (property === "snmp") {
        this.setItemCheck({ row, property: "tftp", value });
        this.setItemDisabled({ row, property: "tftp", value: true });
        this.disableAll.tftp = true;
      }

      // TFTP前面的列没有选中，那么TFTP禁用
      if (["ssh", "telnet"].includes(property)) {
        this.setItemDisabled({ row, property: "tftp", value: !value });

        // tftp前面的ssh、telnet是全部选中，那么tftp需要解除禁用
        if (ifCheckAllBeforeTftp) {
          this.disableAll.tftp = false;
        } else {
          this.disableAll.tftp = true;
        }
      }

      this.$emit("check-change", { row, property, value });
    },
    setItemDisabled({ row, property, value }) {
      row._disabled[property] = value;
    },
    loadPage(config) {
      if (this.resourceDialog.selectedResourceIds == null) {
        return;
      }

      let model = JSON.parse(JSON.stringify(config));
      let meta = "network";
      let formName = this.__getMetaForm(meta, "RESOURCE", "config");
      if (formName == null || formName == "") {
        return;
      }

      model.filters = this.__andFilter(model.filters, {
        column: "id",
        comparison: "N_I",
        params: this.resourceDialog.selectedResourceIds,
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
    confirmSelect() {
      let selection = this.$refs.resourceTableInDialog.getSelection();

      selection = cloneDeep(selection).map((item) => {
        ["ssh", "telnet", "snmp", "tftp"].forEach((type) => {
          const ifCheckAll = this.checkAll[type];
          if (ifCheckAll) {
            this.checkAll[type] = false;
            this.indeterminate[type] = true;
          }
        });

        item.ssh = false;
        item.telnet = false;
        item.snmp = false;
        item.tftp = false;

        item._disabled = { tftp: true };

        item.resourceId = item.id;

        return item;
      });

      this.tableData = [...this.tableData, ...selection];

      const newValue = [...this.tableData];
      this.$emit("change", newValue);
      this.dispatch("ElFormItem", "el.form.change", [newValue]);
      this.closeSelect();
    },
    openResourceDialog() {
      this.resourceDialog.show = true;
      this.resourceDialog.loading = true;

      const meta = "Resource";
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");
      const currentSelectedResourceIds = this.tableData.map((item) => item.id);
      const { originResourceIds } = this;

      getColumnsInfo({
        vm: this,
        formName,
        originResourceIds,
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
    closeSelect() {
      this.resourceDialog = getResourceDialog();
    },
    selectResourceChange(selection) {
      this.resourceSelection = selection;
      this.$emit("selection-change", selection);
    },
    getSelection() {
      return this.resourceSelection;
    },
    batchDelResource() {
      const selection = this.resourceSelection;

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条数据，再批量删除",
          type: "warning",
        });
        return;
      }

      const idMap = selection.reduce((idMap, item) => {
        idMap.set(item.id, true);
        return idMap;
      }, new Map());

      const newValue = this.tableData.filter((item) => {
        return !idMap.has(item.id);
      });

      this.tableData = [...newValue];
      this.resourceSelection = [];

      this.$emit("change", newValue);
      this.dispatch("ElFormItem", "el.form.change", [newValue]);
    },
    setHeaderCheckboxStatus(params = {}) {
      const list = getArray(params.list);

      ["ssh", "telnet", "snmp", "tftp"].forEach((property) => {
        const checkedCount = list.filter((row) => {
          return row[property];
        }).length;

        const ifCheckAll = checkedCount > 0 && checkedCount === list.length;
        const ifIndeterminate = checkedCount > 0 && checkedCount < list.length;

        this.checkAll[property] = ifCheckAll;
        this.indeterminate[property] = ifIndeterminate;
      });
    },
    async batchTest() {
      if (this.testing) return;

      const selection = this.resourceSelection;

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
        item.configSuccess = null;
        item.content = "";
      });

      await timeoutPromise();

      selection.forEach((item, index) => {
        const data = {
          ip: item.ip,
          resourceId: item.resourceId,
          snmp: item.snmp,
          ssh: item.ssh,
          telnet: item.telnet,
          tftp: item.tftp,
        };
        const requestPromiseFactory = () => {
          return configBackupRuleService
            .testRule(data)
            .then((res) => {
              if (res.status === 200) {
                const data = res.data || {};
                const { channelSuccess, configSuccess, content, resourceId } =
                  data;
                item.channelSuccess = channelSuccess;
                item.configSuccess = configSuccess;
                item.content = content;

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
      const selection = this.resourceSelection;
      // 触发dom更新，渲染测试结果
      this.tableData = [...this.tableData];
      this.$nextTick(() => {
        // 回显选中项
        selection.forEach((selectedRow) => {
          this.$refs.resourceTable.toggleRowSelection(selectedRow, true);
        });
      });
    },
    openConfigFileDialog(row) {
      const { content } = row;
      this.configFileDialog.show = true;
      this.configFileDialog.fileContent = content;
    },
    closeConfigFileDialog() {
      this.configFileDialog = getConfigFileDialog();
    },
    getStatusColor(status) {
      if (status) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
  },
};
