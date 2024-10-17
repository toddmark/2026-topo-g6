import ipManagementService from "@/api/monitor/ipManagementService";
import noticeMethodService from "@/api/monitor/noticeMethodService";
import { getDefaultScanParametersDialog } from "./utils/index";
import AlarmInput from "@/app/components/alarm/input";

export default {
  name: "accessList",
  components: { AlarmInput },
  computed: {
    ifShowCurrentAlert() {
      return this.alertTypeDisplay && this.alertLevelDisplay;
    },
    alertTypeDisplay() {
      const alertTypeDisplay = [];

      this.scanParametersDialog.alertTypeOptions.forEach((item) => {
        const selected = this.alertDisplayData[item.formKey];

        if (selected) {
          alertTypeDisplay.push(item.displayLabel);
        }
      });

      return alertTypeDisplay.join("、");
    },
    alertLevelDisplay() {
      let alertLevelDisplay = "";

      if (this.alertDisplayData.alertLevel > 0) {
        const value2Option =
          this.scanParametersDialog.commonRadioOptions.reduce((map, item) => {
            map[item.value] = item;
            return map;
          }, {});

        alertLevelDisplay = value2Option[this.alertDisplayData.alertLevel];
      }

      return alertLevelDisplay;
    },
  },
  data() {
    return {
      config: {
        partitionId: null,
      },
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "ip_manager_white_list",
        },
        columns: [
          {
            name: "ip",
            label: "IP地址",
            width: 160,
            widthFixed: true,
            // type: "IP",
            // router: {
            //   name: "terminalLocationDetail",
            //   params: "ip",
            //   query: "linkId",
            // },
          },
          {
            name: "mac",
            label: "MAC地址",
            width: 140,
            widthFixed: true,
          },
          {
            name: "resourceLabel",
            label: "资源名称",
            width: 170,
            type: "template",
            className: "router-tool-tip-color",
          },
          {
            name: "metaClass",
            label: "资源类型",
            type: "meta",
            width: 120,
            widthFixed: true,
          },
          {
            name: "linkIp",
            label: "接入设备",
            width: 260,
            sortable: false,
          },
          {
            name: "linkPort",
            label: "接入端口",
            width: 260,
            sortable: false,
          },
          {
            name: "linkVlan",
            label: "接入Vlan",
            width: 150,
            sortable: false,
          },
          {
            name: "ipStatus",
            label: "Ping状态",
            type: "template",
            enum: "ip_monitor_status",
            width: 100,
            widthFixed: true,
            search: false,
          },
          {
            name: "createdTime",
            label: "授权时间",
            type: "Date",
            width: 180,
            widthFixed: true,
          },
        ],
        operation: {
          actions: [
            {
              name: "moveOut",
              label: "移出名单",
              icon: "&#xe6a2",
              permission: "monitor:accessList:config",
              act: this.handleMoveOutClick,
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      multipleSelection: [],
      // 设置扫描参数 dialog -- start
      scanParametersDialog: getDefaultScanParametersDialog(),
      alertDisplayData: {
        ipAccess: false,
        macBinding: false,
        portBinding: false,
        alertLevel: null,
      },
    };
  },
  created() {
    this.queryConfigScan();
  },
  methods: {
    queryIpList(config) {
      config = { ...this.config, ...config };

      ipManagementService.queryWhiteList(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    handleMoveOutClick(row) {
      this.$hiteConfirm("确认移出名单吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.moveOut(row.id);
        })
        .catch(() => {});
    },
    moveSelectionOutWhiteList() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条数据，再移出名单",
          type: "warning",
        });

        return;
      }

      this.$hiteConfirm("确认移出名单吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          const ids = selection.map((item) => item.id).join(",");
          this.moveOut(ids);
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    moveOut(data) {
      return ipManagementService.deleteWhiteList(data).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: "移出名单成功",
            type: "success",
          });
          this.refreshTable();
        } else {
          this.$errorTip("移出名单失败:" + res.message);
        }
      });
    },
    // 请求扫描参数
    queryConfigScan() {
      return new Promise((resolve, reject) => {
        ipManagementService
          .queryConfigAlert()
          .then((res) => {
            const { status, data } = res;
            if (status == 200) {
              if (!data) {
                return;
              }

              this.scanParametersDialog.form.alertLevel = data.alertLevel;
              this.scanParametersDialog.form.ipAccess = data.ipAccess;
              this.scanParametersDialog.form.macBinding = data.macBinding;
              this.scanParametersDialog.form.portBinding = data.portBinding;
              this.scanParametersDialog.form.noticeMethodId = data.noticeMethodId;

              this.alertDisplayData.alertLevel = data.alertLevel;
              this.alertDisplayData.ipAccess = data.ipAccess;
              this.alertDisplayData.macBinding = data.macBinding;
              this.alertDisplayData.portBinding = data.portBinding;

              resolve(res);
            } else {
              reject(res);
              this.$errorTip(res.message);
            }
          })
          .catch(reject);
      });
    },
    queryNoticeMethodOptions() {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
        noticeType: "alarm",
      };

      return noticeMethodService.queryConfigList(config).then((res) => {
        if (res.status == 200) {
          this.scanParametersDialog.noticeMethodOptions = res.data.rows.map(
            (item) => {
              return {
                label: item.label,
                value: item.id,
              };
            }
          );
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    openScanParametersDialog() {
      this.scanParametersDialog.visible = true;
      this.scanParametersDialog.loading = true;
      const promiseList = [];
      promiseList.push(this.queryConfigScan());
      promiseList.push(this.queryNoticeMethodOptions());
      Promise.all(promiseList).finally(() => {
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

        this.scanParametersDialog.cfmBtnLoading = true;

        if (form.noticeMethodId === "") {
          form.noticeMethodId = null;
        }

        try {
          const updateConfigScanResponse =
            await ipManagementService.updateConfigAlert(form);

          if (updateConfigScanResponse.status === 200) {
            this.$message({
              message: "保存成功",
              type: "success",
            });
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
    refreshAlertConfig() {
      this.queryConfigScan();
    },
    refreshTable() {
      this.$refs.table.reloadData();
    },
    getIpStatusClass(ipStatus) {
      if (ipStatus === "1") {
        return "online-color";
      } else if (ipStatus === "0") {
        return "offline-color";
      } else if (ipStatus === "-1") {
        return "unknown-color";
      } else {
        return "";
      }
    },
  },
};
