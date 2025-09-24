<template>
  <div class="container trapSetting-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="getSyslogAlarmList"
        >
          <template #headers>
            <hite-button key="add" @click="addTrapSetting" permission="monitor:logRule:add"
              >新增</hite-button
            >
            <hite-button key="delete" @click="batchDelTrapSetting" permission="monitor:logRule:del"
              >删除</hite-button
            >
          </template>
          <template v-slot:row="data">
            <span
              v-if="data.column.name === 'enable'"
              :class="getTramAlarmStatusColor(data.row.enable)"
            >
              {{ data.row.enable ? "启用" : "停用" }}
            </span>
            <hite-enum
              v-if="data.column.name === 'alarmLevel'"
              :class="__getAlarmLevelColor(data.row.alarmLevel)"
              :value="data.row.alarmLevel"
              enum="monitor_detector_level"
            ></hite-enum>
          </template>
        </hite-main-table>
      </div>
    </div>
    <alarm-level-dialog
      v-if="alarmLevelCfg.visible"
      :visible="alarmLevelCfg.visible"
      :data="alarmLevelCfg.data"
      :cfmBtnLoading="alarmLevelCfg.cfmBtnLoading"
      @save="saveAlarmLevel"
      @close="closeEditLevelDialog"
    />
  </div>
</template>

<script >
import syslogSettingService from "@/api/monitor/syslogSettingService.js";
import AlarmLevelDialog from "@/app/components/alarm/levelDialog/index.vue";
import { getAlarmLevelDialogCfg } from "@/app/components/alarm/levelDialog/utils/config";
import conditionTableVue from "./conditionTable.vue";

export default {
  name: "syslogSetting",
  components: {
    conditionTableVue,
    AlarmLevelDialog,
  },
  computed: {},
  data() {
    return {
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "monitor_syslog_alarm_change",
        },
        columns: [
          {
            name: "label",
            label: "告警规则",
            width: 120,
            type: "router",
            router: { name: "syslogSettingDetail", params: "id" },
          },
          {
            name: "alarmLevel",
            label: "告警等级",
            type: "template",
            enum: "monitor_detector_level",
            width:115,
            widthFixed: true
          },
          {
            name: "enable",
            label: "规则状态",
            type: "template",
            options: [
              { value: 1, label: "启用" },
              { value: 0, label: "停用" },
            ],
            width: 80,
          },
          {
            name: "flag",
            label: "标记",
            type: "enum",
            enum: "system_flag",
            width: 80,
            widthFixed: true,
            hideQuickFilter: true,
          },
        ],
        operation: {
          width: 150,
          actions: [
            {
              label: "启用",
              icon: "start",
              act: this.enDisableReportRule,
              permission: "monitor:logRule:enable",
              hide: true,
              validate: (row, index) => {
                return row.enable == false;
              },
            },
            {
              label: "停用",
              icon: "stop",
              act: this.enDisableReportRule,
              permission: "monitor:logRule:enable",
              hide: true,
              validate: (row, index) => {
                return row.enable == true;
              },
            },
            {
              name: "edit",
              label: "编辑",
              icon: "edit",
              act: this.editRow,
              permission: "monitor:logRule:edit",
              validate: (row, index) => {
                return row.enable == false;
              },
            },
            {
              name: "editLevel",
              label: "修改告警等级",
              icon: "&#xe6f2;",
              permission: "monitor:logRule:edit",
              act: this.showEditLevelDialog,
            },
            {
              label: "删除",
              icon: "delete",
              permission: "monitor:logRule:del",
              act: this.deleteRow,
              validate: (row, index) => {
                return row.flag == "1" && row.enable == false;
              },
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      alarmLevelCfg: getAlarmLevelDialogCfg(),
    };
  },
  created() {
    // this.init();
  },
  methods: {
    getSyslogAlarmList(config) {
      syslogSettingService.syslogAlarmConfiglist(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },
    getTramAlarmStatusColor(status) {
      if (status) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    addTrapSetting() {
      this.$toPage({
        name: "syslogSettingAdd",
      });
    },
    editRow({ id }) {
      this.$toPage({
        name: "syslogSettingEdit",
        params: {
          id,
        },
      });
    },
    batchDelTrapSetting() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }
      // selection = selection.filter(sel => sel.enable == false)
      // if(selection.length === 0) {
      //   this.$message({
      //     message: '没有停用规则，不能进行删除',
      //     type: 'warning'
      //   });
      //   return
      // }
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.multipleSelection = selection.map((item) => item.id);
          syslogSettingService
            .deleteSyslogAlarmConfig(this.multipleSelection)
            .then((res) => {
              if (res.status === 200) {
                this.$deleteInfo(res.data);
                this.$refs.table.reloadData();
              } else {
                // this.$message({
                //   message: "删除失败:" + res.message,
                //   type: "error",
                // });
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
    enDisableReportRule(row) {
      syslogSettingService.syslogAlarmConfigEnable(row.id).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: row.enable == 1 ? "停用成功" : "启用成功",
            type: "success",
          });
          this.$refs.table.reloadData();
        } else {
          // this.$message({
          //   message:
          //     (row.enable == 1 ? "停用失败：" : "启用失败：") + res.message,
          //   type: "error",
          // });
          this.$errorTip(
            (row.enable == 1 ? "停用失败：" : "启用失败：") + res.message
          );
        }
      });
    },
    deleteRow(row) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          syslogSettingService.deleteSyslogAlarmConfig([row.id]).then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.$refs.table.reloadData();
            } else {
              // this.$message({
              //   message: "删除失败:" + res.message,
              //   type: "error",
              // });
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
    showEditLevelDialog(row) {
      this.alarmLevelCfg.visible = true;
      this.alarmLevelCfg.data = {
        ...row,
        level: row.alarmLevel,
      };
    },
    closeEditLevelDialog() {
      this.alarmLevelCfg = getAlarmLevelDialogCfg();
    },
    saveAlarmLevel(args = {}) {
      this.alarmLevelCfg.cfmBtnLoading = true;

      const { form } = args;

      syslogSettingService
        .updateAlarmLevel({ ...form, alarmLevel: form.level }, form.id)
        .then((res) => {
          if (res.status === 200) {
            this.$message({
              message: "保存成功",
              type: "success",
            });

            this.$refs.table.reloadData();
            this.closeEditLevelDialog();
          } else {
            this.$errorTip(res.message);
          }
        })
        .finally(() => {
          this.alarmLevelCfg.cfmBtnLoading = false;
        });
    },
  },
};
</script>

<style lang="scss" scoped>
::v-deep {
  .radio-group-validity {
    .el-radio {
      margin-right: 24px;
    }
  }
}
</style>
<style lang="scss">
.trapSetting-container {
  .urgency {
    color: #f84040;
  }
  .senior {
    color: #ac2de9;
  }
  .lurgency {
    color: #f88240;
  }
  .general {
    color: #f2eb40;
  }
  .hint {
    color: #44b2ff;
  }
}
</style>
