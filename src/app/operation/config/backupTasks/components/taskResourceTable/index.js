import { cloneDeep } from "lodash";
import configBackupRuleService from "@/api/operation/configBackupRuleService";
import formDataService from "@/api/form/formDataService.js";
import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import { getArray, timeoutPromise } from "@/utils/index";
import RequestQueue from "@/utils/requestQueue";
import {
  getResourceDialog,
  getConfigFileDialog,
  getTaskResourceTableCfg,
  getTestingCfg,
} from "./utils/config";
import {
  getColumnsInfo,
  topoPeekAndGetCredential,
  getCredential,
} from "./utils/request";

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
    ifShowSelection: {
      type: Boolean,
      default: true,
    },
    ifShowOperation: {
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
      testingCfg: getTestingCfg(),
      tableData: [],
      checkAll: {
        ssh: false,
        telnet: false,
        snmp: false,
        tftp: false,
      },
      disableAll: {
        ssh: false,
        telnet: false,
        snmp: false,
        tftp: true,
      },
      hideAll: {
        ssh: true,
        telnet: true,
        snmp: true,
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
      resourceDialogCfmLoading: false,
      taskResourceTableCfg: getTaskResourceTableCfg({
        vm: this,
        ifShowSelection: this.ifShowSelection,
        ifShowOperation: this.ifShowOperation,
      }),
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
  beforeDestroy() {
    this.requestQueueIns.resetQueue();
  },
  methods: {
    async get(val) {
      const resourceItems = val.map((item) => {
        return { ...item };
      });

      const [originResourceList, resourceId2Protocol] =
        await topoPeekAndGetCredential({ resourceItems });

      const idMap = originResourceList.reduce((idMap, item) => {
        idMap.set(item.id, item);
        return idMap;
      }, new Map());

      this.tableData = val.reduce((tableData, item) => {
        const originResource = idMap.get(item.resourceId);

        // peekIds没有查到，那么表示该资源已删除，不再展示
        if (!originResource) {
          return tableData;
        }

        const newItem = { ...item, ...originResource };

        newItem.ssh = Boolean(newItem.ssh);
        newItem.telnet = Boolean(newItem.telnet);
        newItem.snmp = Boolean(newItem.snmp);
        newItem.tftp = Boolean(newItem.tftp);

        const ifCheckSshOrTelnet = newItem.ssh || newItem.telnet;
        const ifCheckSnmp = newItem.snmp;
        const tftpDisabled = ifCheckSnmp
          ? true
          : ifCheckSshOrTelnet
          ? false
          : true;
        newItem._disabled = {
          tftp: tftpDisabled,
        };
        newItem._hide = { ssh: false, telnet: false, snmp: false, tftp: false };

        // 若资源没有绑定相应协议的访问凭据，那么隐藏checkbox
        if (resourceId2Protocol) {
          ["ssh", "telnet", "snmp"].forEach((protocol) => {
            const hasProtocol =
              resourceId2Protocol[item.resourceId] &&
              resourceId2Protocol[item.resourceId][protocol];
            newItem._hide[protocol] = !hasProtocol;
          });

          // 前面三项都隐藏，那么tftp也隐藏掉
          newItem._hide.tftp = ["ssh", "telnet", "snmp"].every(
            (protocol) => newItem._hide[protocol]
          );
        }

        tableData.push(newItem);

        return tableData;
      }, []);

      this.setHideAll();
      this.setCheckAllAndIndeterminate();
    },
    headerOperate(type) {
      console.log(type);
    },
    handleCheckAllChange(data) {
      const {
        scope: {
          column: { name: property },
        },
        value,
      } = data;

      const notHideFiltered = this.tableData.filter(
        (item) => !item._hide[property]
      );

      notHideFiltered.forEach((row) => {
        this.setItemCheck({ row, property, value });
      });

      this.$emit("check-all-change", { property, value });
      this.$emit("change", [...this.tableData]);
    },
    handleCheckChange(data) {
      const { scope, value } = data;
      const {
        column: { name: property },
        row,
      } = scope;

      this.setItemCheck({ row, property, value });

      this.$emit("change", [...this.tableData]);
    },
    // property: view update delete
    setItemCheck({ row, property, value, effectOthers = true }) {
      row[property] = value;

      // list为当前项所在列所有显示的checkbox
      const list = this.tableData.filter((item) => !item._hide[property]);
      // 所有显示的checkbox中，被选中的数量
      const checkedCount = list.filter((row) => {
        return row[property];
      }).length;

      const sshAndTelnet = ["ssh", "telnet"];
      // 有ssh或telnet的list
      const listHasSSHOrTelnet = this.tableData.filter((item) => {
        // 有ssh或telnet
        return sshAndTelnet.some((protocol) => !item._hide[protocol]);
      });
      const checkedSSHorTelnetCount = listHasSSHOrTelnet.filter((row) => {
        // 有ssh或telnet 且选中
        return sshAndTelnet.some(
          (protocol) => !row._hide[protocol] && row[protocol]
        );
      }).length;

      const ifCheckAll = checkedCount > 0 && checkedCount === list.length; // 判断该列是否全选
      const ifIndeterminate = checkedCount > 0 && checkedCount < list.length; // 判断该列是否半选
      // 判断列表中的ssh和telnet的并集是否全选，且并集的数量等于列表的总数
      const ifCheckAllBeforeTftp =
        checkedSSHorTelnetCount > 0 &&
        checkedSSHorTelnetCount === listHasSSHOrTelnet.length &&
        listHasSSHOrTelnet.length === this.tableData.length;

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

      // TFTP前面的列(ssh、telnet)没有选中，那么TFTP禁用
      // 如果有选中，那么TFTP解除禁用
      if (["ssh", "telnet"].includes(property)) {
        this.setItemDisabled({ row, property: "tftp", value: !value });

        // tftp前面的ssh、telnet是全部选中，那么tftp需要解除禁用
        this.disableAll.tftp = !ifCheckAllBeforeTftp;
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

      const excludeMetaClass = ["huaweiAP", "huaweiAC", "firewall"];
      const filters = [
        this.__newFilter({
          column: "id",
          comparison: "N_I",
          params: this.resourceDialog.selectedResourceIds,
        }),
        this.__newFilter({
          column: "monitorState",
          comparison: "EQ",
          params: "1",
        }),
        this.__newFilter({
          column: "metaClass",
          comparison: "N_I",
          params: excludeMetaClass,
        }),
      ];
      model.filters = this.__andFilters(model.filters, filters);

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
      this.resourceDialogCfmLoading = true;

      let selection = this.$refs.resourceTableInDialog.getSelection();

      let resourceId2Protocol = null;

      if (selection.length > 0) {
        // 请求访问凭据信息
        resourceId2Protocol = await getCredential({
          resourceItems: selection.map((item) => ({ resourceId: item.id })),
        });
      }

      selection = cloneDeep(selection).map((item) => {
        item.ssh = false;
        item.telnet = false;
        item.snmp = false;
        item.tftp = false;

        item.resourceId = item.id;

        item._disabled = { tftp: true };
        item._hide = { ssh: false, telnet: false, snmp: false, tftp: false };

        // 若资源没有绑定相应协议的访问凭据，那么隐藏checkbox
        if (resourceId2Protocol) {
          ["ssh", "telnet", "snmp"].forEach((protocol) => {
            const hasProtocol =
              resourceId2Protocol[item.resourceId] &&
              resourceId2Protocol[item.resourceId][protocol];
            item._hide[protocol] = !hasProtocol;
          });

          // 前面三项都隐藏，那么tftp也隐藏掉
          item._hide.tftp = ["ssh", "telnet", "snmp"].every(
            (protocol) => item._hide[protocol]
          );
        }

        return item;
      });

      this.resourceDialogCfmLoading = false;

      this.tableData = [...this.tableData, ...selection];

      this.setHideAll();
      this.setCheckAllAndIndeterminate();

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

      this.setHideAll();
      this.setCheckAllAndIndeterminate();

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
      this.testingCfg = getTestingCfg();
      this.testingCfg.loading = true;

      selection.forEach((item) => {
        item.channelSuccess = null;
        item.configSuccess = null;
        item.content = "";
      });

      await timeoutPromise();

      // 计数，响应的测试
      let responsedCount = 0;

      selection.forEach((item, index) => {
        const data = {
          ip: item.ip,
          resourceId: item.resourceId,
          snmp: item.snmp,
          ssh: item.ssh,
          telnet: item.telnet,
          tftp: item.tftp,
          metaClass: item.metaClass,
        };
        const requestPromiseFactory = () => {
          return configBackupRuleService
            .testRule(data)
            .then((res) => {
              if (res.status === 200) {
                const data = res.data || {};
                const { channelSuccess, configSuccess, content, resourceId } =
                  data;
                item.channelSuccess = Boolean(channelSuccess);
                item.configSuccess = Boolean(configSuccess);
                item.content = content;

                this.refresh();
              }
            })
            .catch((err) => {
              console.error(err);
              item.channelSuccess = false;
              item.configSuccess = false;
              item.content = "";

              this.refresh();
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
      const selection = this.resourceSelection;
      // 触发dom更新，渲染测试结果
      this.tableData = [...this.tableData];
      this.$nextTick(() => {
        if (this.$refs.resourceTable) {
          // 回显选中项
          selection.forEach((selectedRow) => {
            this.$refs.resourceTable.toggleRowSelection(selectedRow, true);
          });
        }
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
    // 设置全选是否选中以及是否半选
    setCheckAllAndIndeterminate() {
      const protocols = ["ssh", "telnet", "snmp", "tftp"];
      let checkAll = {
        ssh: true,
        telnet: true,
        snmp: true,
        tftp: true,
      };

      const indeterminate = {
        ssh: false,
        telnet: false,
        snmp: false,
        tftp: false,
      };

      if (this.tableData.length > 0) {
        this.tableData.forEach((item) => {
          protocols.forEach((protocol) => {
            if (!item._hide[protocol]) {
              checkAll[protocol] = checkAll[protocol] && item[protocol];
              indeterminate[protocol] =
                indeterminate[protocol] || item[protocol];
            }
          });
        });
      } else {
        checkAll = {
          ssh: false,
          telnet: false,
          snmp: false,
          tftp: false,
        };
      }

      protocols.forEach((protocol) => {
        if (checkAll[protocol]) {
          indeterminate[protocol] = false;
        }

        this.checkAll[protocol] = checkAll[protocol];
        this.indeterminate[protocol] = indeterminate[protocol];
      });
    },
    // 设置是否隐藏全选
    setHideAll() {
      const protocols = ["ssh", "telnet", "snmp", "tftp"];
      const hideAll = {
        ssh: true,
        telnet: true,
        snmp: true,
        tftp: true,
      };

      this.tableData.forEach((item) => {
        protocols.forEach((protocol) => {
          hideAll[protocol] = hideAll[protocol] && item._hide[protocol];
        });
      });

      protocols.forEach((protocol) => {
        this.hideAll[protocol] = hideAll[protocol];
      });
    },
  },
};
