import configBackupRuleService from "@/api/operation/configBackupRuleService";
import { getString } from "@/utils/index";
import ExecDialog from "./components/execDialog/index.vue";
import { getExecDialog, daysOfWeekMap, daysOfMonthMap } from "./utils/config";
import { queryExecResourceList, getLastTask } from "./utils/request";

export default {
  name: "backupTasks",
  components: { ExecDialog },
  computed: {},
  data() {
    return {
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "report_rule_change",
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (column.property == "status") {
            if (row.status == "0") {
              return { color: "#67C8FF" };
            } else if (row.status == "1") {
              return { color: "#FFF84F" };
            } else if (row.status == "2") {
              return { color: "#59E443" };
            } else if (row.status == "3") {
              return { color: "#E46043" };
            }
          } else if (column.property == "enable") {
            if (row.enable == "1") {
              return { color: "#59E443" };
            } else {
              return { color: "#E46043" };
            }
          }
        },
        columns: [
          {
            name: "label",
            label: "任务名称",
            width: 238,
            type: "router",
            router: { name: "configBackupTasksDetail", params: "id" },
          },
          {
            name: "enable",
            label: "管理状态",
            type: "template",
            width: 100,
            widthFixed: true,
            options: [
              { label: "启用", value: true },
              { label: "停用", value: false },
            ],
          },
          {
            name: "cycle",
            label: "备份周期",
            type: "template",
            width: 180,
            widthFixed: true,
            search: false,
          },
          {
            name: "nextTime",
            label: "下次更新时间",
            type: "Date",
            width: 180,
            widthFixed: true,
            search: false,
          },
          {
            name: "backupTime",
            label: "最近执行时间",
            type: "Date",
            width: 180,
            widthFixed: true,
            search: false,
          },
          {
            name: "status",
            label: "最近执行状态",
            width: 130,
            widthFixed: true,
            type: "template",
            sortable: false,
            options: [
              { label: "进行中", value: "1" },
              { label: "成功", value: "2" },
              { label: "失败", value: "3" },
            ],
          },
          {
            name: "updatedTime",
            label: "更新时间",
            type: "Date",
            search: false,
            width: 180,
            widthFixed: true,
          },
        ],
        operation: {
          width: 160,
          actions: [
            {
              name: "start",
              label: "启用",
              icon: "start",
              act: this.enable,
              permission: "configBackup:rule:enable",
              hide: true,
              validate: (row, index) => !row.enable,
            },
            {
              name: "stop",
              label: "停用",
              icon: "stop",
              act: this.enable,
              permission: "configBackup:rule:enable",
              hide: true,
              validate: (row, index) => row.enable,
            },
            {
              name: "gen",
              label: "执行",
              icon: "gen-report",
              act: this.openExecDialog,
              permission: "configBackup:rule:exec",
              hide: true,
              validate: (row, index) => row.status !== "1",
            },
            {
              name: "gen",
              label: "停止",
              icon: "&#xe6c2",
              act: this.openExecDialog,
              permission: "configBackup:rule:exec",
              hide: true,
              validate: (row, index) => row.status === "1",
            },
            {
              name: "edit",
              label: "查看最近结果",
              icon: "&#xe6c1",
              act: this.openLastResult,
            },
            {
              name: "edit",
              label: "编辑",
              icon: "edit",
              act: this.edit,
              permission: "configBackup:rule:edit",
              validate: (row, index) => {
                return !row.enable;
              },
            },
            {
              name: "del",
              label: "删除",
              icon: "delete",
              act: this.del,
              permission: "configBackup:rule:del",
              validate: (row, index) => {
                return !row.enable;
              },
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      execDialog: getExecDialog(),
    };
  },
  created() {
    // this.init();
  },
  methods: {
    getTaskList(config) {
      return configBackupRuleService.queryRuleList(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    add() {
      this.$toPage({
        name: "configBackupTasksAdd",
      });
    },
    edit({ id }) {
      this.$toPage({
        name: "configBackupTasksEdit",
        params: {
          id,
        },
      });
    },
    batchDel() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }
      selection = selection.filter((sel) => !sel.enable);
      if (selection.length === 0) {
        this.$message({
          message: "没有停用规则，不能进行删除",
          type: "warning",
        });
        return;
      }
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.multipleSelection = selection.map((item) => item.id);
          configBackupRuleService
            .deleteRule(this.multipleSelection)
            .then((res) => {
              if (res.status === 200) {
                this.$deleteInfo(res.data);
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
    openExecDialog(row) {
      this.execDialog.visible = true;
      this.execDialog.loading = true;
      this.execDialog.row = row;

      const ifExcuting = row.status === "1";

      if (ifExcuting) {
        this.execDialog.showSelection = false;
        this.execDialog.title = "正在执行";
      } else {
        this.execDialog.showSelection = true;
        this.execDialog.title = "立即执行";
      }

      queryExecResourceList(row)
        .then((params) => {
          this.execDialog.resourceList = params;
        })
        .finally(() => {
          this.execDialog.loading = false;
        });
    },
    execRuleSuccess() {
      const row = this.execDialog.row;
      row.status = "1";
      this.openExecDialog(row);
    },
    stopRuleSuccess() {
      const row = this.execDialog.row;
      row.status = "0";
      this.openExecDialog(row);
    },
    execCompleted() {
      this.execDialog.showBtn = false;
      this.execDialog.title = "执行完成";
      this.refresh();
    },
    fetchResult() {
      const row = this.execDialog.row;
      queryExecResourceList(row).then((params) => {
        this.execDialog.resourceList = params;
      });
    },
    openLastResult(row) {
      this.execDialog.visible = true;
      this.execDialog.loading = true;
      this.execDialog.row = row;
      this.execDialog.showBtn = false;
      this.execDialog.showSelection = false;
      this.execDialog.title = "任务执行日志";

      getLastTask(row)
        .then((params) => {
          this.execDialog.resourceList = params;
        })
        .finally(() => {
          this.execDialog.loading = false;
        });
    },
    closeExecDialog() {
      this.execDialog = getExecDialog();
    },
    enable(row) {
      configBackupRuleService.enable(row).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: row.enable ? "停用成功" : "启用成功",
            type: "success",
          });

          this.refresh();
        } else {
          this.$errorTip(
            (row.enable ? "停用失败：" : "启用失败：") + res.message
          );
        }
      });
    },
    stop(row) {
      configBackupRuleService.enable(row).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: row.enable == 1 ? "停用成功" : "启用成功",
            type: "success",
          });
        } else {
          // this.$message({
          //   message: (row.enable == 1? '停用失败：': '启用失败：') + res.message,
          //   type: 'error'
          // });
          this.$errorTip(
            (row.enable == 1 ? "停用失败：" : "启用失败：") + res.message
          );
        }
      });
    },
    del(row) {
      if (row.enable) {
        this.$message({
          message: "规则启用状态，不能删除",
          type: "warning",
        });
        return;
      }
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          configBackupRuleService.deleteRule([row.id]).then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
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
    getEnableStatusColor(status) {
      if (status) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getStatusColor(status) {
      if (status == "1") {
        return "yellow-column";
      } else if (status == "2") {
        return "green-column";
      } else if (status == "3") {
        return "red-column";
      }
    },
    translateStatus(status) {
      if (status == "1") {
        return "进行中";
      } else if (status == "2") {
        return "成功";
      } else if (status == "3") {
        return "失败";
      }
    },
    refresh() {
      this.$refs.table.reloadData();
    },
    translateCycle(row) {
      const { cycle, time, dayOfWeek, dayOfMonth } = row;
      const ifShowHHmm = ["day", "week", "month"].includes(cycle);
      let cycleString = "";

      if (ifShowHHmm) {
        if ("day" === cycle) {
          cycleString = "每日";
        } else if ("week" === cycle) {
          const target = daysOfWeekMap.get(dayOfWeek);
          cycleString = target ? `每周${target.label}` : "";
        } else if ("month" === cycle) {
          const target = daysOfMonthMap.get(dayOfMonth);
          cycleString = target ? `每月${target.label}` : "";
        }

        const HHmm = getString(time);

        if (HHmm) {
          cycleString += ` ${HHmm}`;
        }
      } else {
        const date = getString(time);
        cycleString = date;
      }

      return cycleString;
    },
  },
};
