import * as ipScanService from "@/api/ip/ipScanService";
import formDataService from "@/api/form/formDataService.js";
import formService from "@/api/form/formService";
import { getString, getNumber, getArray } from "@/utils/index";
import { getDefaultScanParametersDialog, MINUTES_IN_SINGLE_DAY } from "./utils";

export default {
  data() {
    return {
      tableConfig: {
        refresh: {
          topics: "monitor_discovery_record",
        },
        selectMode: false,
        columns: [
          {
            name: "label",
            label: "扫描记录",
            width: 200,
            type: "router",
            router: { name: "ipScanDetail", params: "id" },
          },
          {
            name: "startTime",
            label: "开始时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            name: "endTime",
            label: "结束时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            name: "interval",
            label: "总耗时(秒)",
            type: "template",
            width: 100,
          },
          {
            name: "status",
            label: "执行状态",
            width: 120,
            type: "template",
            widthFixed: true,
          },
          { name: "total", label: "扫描结果", width: 100, widthFixed: true },
        ],
        operation: {
          actions: [
            {
              name: "stop",
              label: "终止扫描",
              icon: "stop",
              act: this.stop,
              hide: true,
              validate: (row, index) => {
                return row.status === "processing";
              },
            },
            {
              name: "delete",
              label: "删除",
              icon: "delete",
              act: this.deleteRow,
              hide: true,
              validate: (row, index) => {
                return row.status != "processing";
              },
            },
          ],
        },
        sort: { column: "startTime", order: "desc" },
      },
      page: [],
      minScanInterval: 60,
      maxScanInterval: MINUTES_IN_SINGLE_DAY,
      // 设置扫描参数 dialog -- start
      scanParametersDialog: getDefaultScanParametersDialog(),
      switchIdListTableConfig: {
        selectMode: false,
        columns: [
          {
            router: {
              name: "resourceView",
              params: [
                { paramKey: "meta", key: "metaClass" },
                { template: "resource" },
                { paramKey: "id", key: "id" },
              ],
            },
            description: "",
            label: "资源名称",
            name: "resourceLabel",
            parameters: {
              router: {
                name: "resourceView",
                params:
                  '[{ "paramKey": "meta",  "key": "metaClass"} , {"template": "resource"}, { "paramKey": "id", "key": "id"}]',
              },
            },
            search: true,
            sortable: true,
            type: "router",
            width: 100,
            widthFixed: false,
          },
          {
            description: "",
            label: "管理IP",
            name: "ip",
            parameters: {},
            search: true,
            sortable: true,
            type: "ip",
            width: 100,
            widthFixed: false,
          },
          {
            description: "",
            label: "资源类型",
            name: "metaClass",
            parameters: {},
            search: true,
            sortable: false,
            type: "meta",
            width: 100,
            widthFixed: false,
          },
          {
            enum: "monitor_state",
            description: "",
            label: "管理状态",
            name: "monitorState",
            parameters: { enum: "monitor_state" },
            search: true,
            sortable: true,
            type: "enum",
            width: 100,
            widthFixed: true,
          },
          {
            enum: "monitor_working_state",
            description: "",
            label: "运行状态",
            name: "workingState",
            parameters: { enum: "monitor_working_state" },
            search: true,
            sortable: false,
            type: "enum",
            width: 100,
            widthFixed: true,
          },
        ],
        operation: {
          actions: [
            {
              name: "delete",
              label: "删除",
              icon: "delete",
              act: this.deleteResource,
              hide: true,
              validate: (row, index) => {
                return row.status != "processing";
              },
            },
          ],
        },
      },
      // 设置扫描参数 dialog -- end
      // 选择交换机 dialog -- start
      resourceFormVisible: false,
      resource: {
        config: {},
        page: [],
      },
      meta: "switch",
      // 选择交换机 dialog -- end
    };
  },
  methods: {
    loadPage(config) {
      ipScanService.queryScanRecord(config).then((res) => {
        if (res.status == 200) {
          const rows = res.data.rows;
          this.page = rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$error("读取失败", res);
        }
      });
    },
    refresh() {
      this.$refs.table.reloadData();
    },
    stop(row, index) {
      this.$hiteConfirm("确认终止扫描吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          ipScanService
            .stop(row.id)
            .then((res) => {
              if (res.status == 200) {
                this.$refs.table.reloadData();
                this.$success("终止成功");
              } else {
                this.$error("终止失败", res);
              }
            })
            .catch((err) => {
              this.$error("终止失败", err);
            });
        })
        .catch(() => {});
    },
    deleteRow(row) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          ipScanService.deleteScanRecord([row.id]).then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.$refs.table.reloadData();
            } else {
              this.$errorTip("删除失败:" + res.message);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    // 请求扫描参数
    queryConfigScan() {
      return new Promise((resolve, reject) => {
        ipScanService
          .queryConfigScan()
          .then((res) => {
            const { status, data } = res;
            if (status == 200) {
              if (!data) {
                return;
              }

              const scanStatus = getString(data.scanStatus || "0", "0");
              const scanInterval = getNumber(
                data.scanInterval,
                this.minScanInterval
              );
              const alertStatus = getString(data.alertStatus || "0", "0");
              const importAlertLevel = getString(
                data.importAlertLevel || "5",
                "5"
              );
              const macBindingAlertLevel = getString(
                data.macBindingAlertLevel || "5",
                "5"
              );
              const portBindingAlertLevel = getString(
                data.portBindingAlertLevel || "5",
                "5"
              );

              this.scanParametersDialog.form.scanStatus = scanStatus;
              this.scanParametersDialog.form.scanInterval = scanInterval;
              this.scanParametersDialog.form.alertStatus = alertStatus;
              this.scanParametersDialog.form.importAlertLevel =
                importAlertLevel;
              this.scanParametersDialog.form.macBindingAlertLevel =
                macBindingAlertLevel;
              this.scanParametersDialog.form.portBindingAlertLevel =
                portBindingAlertLevel;

              resolve(res);
            } else {
              reject(res);
              this.$errorTip(res.message);
            }
          })
          .catch(reject);
      });
    },
    // 请求已配置的交换机列表
    queryConfigSwitch() {
      return new Promise((resolve, reject) => {
        ipScanService
          .queryConfigSwitch()
          .then((res) => {
            const { status, data } = res;
            if (status == 200) {
              const switchIdList = getArray(data);

              this.scanParametersDialog.form.switchIdList = switchIdList;

              resolve(res);
            } else {
              reject(res);
              this.$errorTip(res.message);
            }
          })
          .catch(reject);
      });
    },
    openScanParametersDialog() {
      this.scanParametersDialog.visible = true;
      this.scanParametersDialog.loading = true;

      const queryConfigScanProm = this.queryConfigScan();
      const queryConfigSwitchProm = this.queryConfigSwitch();
      const prommiseList = [];
      prommiseList.push(queryConfigScanProm);
      prommiseList.push(queryConfigSwitchProm);

      Promise.all(prommiseList)
        .catch(() => {
          this.closeScanParametersDialog();
        })
        .finally(() => {
          this.scanParametersDialog.loading = false;
        });
    },
    closeScanParametersDialog() {
      this.scanParametersDialog = getDefaultScanParametersDialog();
      this.$refs.scanParametersDialogForm.resetFields();
    },
    updateScanParameters() {
      this.$refs.scanParametersDialogForm.validate(async (valid) => {
        if (!valid) return;

        const form = { ...this.scanParametersDialog.form };

        form.switchIdList = form.switchIdList.map((item) => item.resourceId);

        this.scanParametersDialog.cfmBtnLoading = true;

        try {
          const checkSwitchResponse = await ipScanService.checkSwitch({
            id: form.switchIdList.join(","),
          });

          if (
            !(checkSwitchResponse.status === 200 && checkSwitchResponse.data)
          ) {
            return this.$errorTip(checkSwitchResponse.message);
          }

          const updateConfigScanResponse = await ipScanService.updateConfigScan(
            form
          );

          if (updateConfigScanResponse.status === 200) {
            this.$message({
              message: "保存成功",
              type: "success",
            });
            this.$refs.table.reloadData();
            this.closeScanParametersDialog();
          } else {
            this.$errorTip(updateConfigScanResponse.message);
          }
        } catch (err) {
          console.error(err);
        } finally {
          this.scanParametersDialog.cfmBtnLoading = false;
        }
      });
    },
    scan() {
      this.$hiteConfirm("确认开启扫描任务吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          ipScanService.scan().then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "开启扫描任务成功",
                type: "success",
              });
              this.$refs.table.reloadData();
            } else {
              this.$errorTip(res.message);
            }
          });
        })
        .catch(() => {});
    },
    indicatorResourceClassChange() {
      const { meta } = this;
      let formName = this.__getMetaForm(meta, "RESOURCE", "config");
      if (formName == null || formName == "") {
        return;
      }
      formService
        .get(formName)
        .then((res) => {
          if (res.status == 200) {
            this.resource.config = this.__parseTableConfig(
              res.data.tableConfig,
              {}
            );
            this.resource.config.selectMode = "multi";
            this.$refs.resourceTable.reloadData();
          } else {
            this.$error("加载表单失败", res);
          }
        })
        .catch((err) => {
          this.$error("加载表单失败", err);
        });
    },
    loadResourcePage(config) {
      const { meta } = this;
      let formName = this.__getMetaForm(meta, "RESOURCE", "config");
      if (formName == null || formName == "") {
        return;
      }
      formDataService.page(formName, config, meta).then((res) => {
        if (res.status == 200) {
          this.resource.page = res.data.rows;
          this.resource.config.total = res.data.total;
        } else {
          this.$error("读取失败", res.message);
        }
      });
    },
    openResourceDialog() {
      this.indicatorResourceClassChange();
      this.resourceFormVisible = true;
    },
    closeResourceDialog() {
      this.resourceFormVisible = false;
      this.resource = {
        config: {},
        page: [],
      };
    },
    confirmResource() {
      let selection = this.$refs.resourceTable.getSelection();
      selection = getArray(selection);

      if (selection.length === 0) {
        this.$message({
          message: "请选择资源",
          type: "warning",
        });
        return;
      }

      const { switchIdList } = this.scanParametersDialog.form;
      const selectedMap = switchIdList.reduce((selectedMap, item) => {
        selectedMap[item.resourceId] = true;

        return selectedMap;
      }, {});

      selection.forEach((item) => {
        if (!selectedMap[item.id]) {
          item.resourceId = item.id;
          item.resourceLabel = item.label;

          switchIdList.push(item);
        }
      });

      this.switchIdListValidateActor();

      this.closeResourceDialog();
    },
    deleteResource(row) {
      const { switchIdList } = this.scanParametersDialog.form;

      this.scanParametersDialog.form.switchIdList = switchIdList.filter(
        (resource) => resource.id !== row.id
      );

      this.switchIdListValidateActor();
    },
    // 更新校验状态
    switchIdListValidateActor() {
      const { switchIdList } = this.scanParametersDialog.form;
      const switchIdListFormItem =
        this.$refs.switchIdListFormItem.$refs.elFormItem;

      switchIdListFormItem.$emit.apply(
        switchIdListFormItem,
        ["el.form.change"].concat([switchIdList])
      );
    },
  },
};
