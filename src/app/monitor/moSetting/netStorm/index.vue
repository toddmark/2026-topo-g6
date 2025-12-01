
<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button key="add" @click="addClick" permission="monitor:netStorm:add">新增</hite-button>
            <hite-button key="delete" @click="batchDel" permission="monitor:netStorm:del">删除</hite-button>
            <hite-button key="import" @click="openImportRuleDialog" permission="monitor:netStorm:edit">导入</hite-button>
            <hite-button key="export" :loading="exporting" @click="exportRules" permission="monitor:netStorm:edit">导出</hite-button>
            <hite-button
              v-if="$isDevMode()"
              key="algorithm"
              @click="openGlobalAlgorithmDialog"
              permission="monitor:netStorm:edit"
              >定位算法</hite-button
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
    <import-rule-dialog
      v-if="importRuleDialogCfg.visible"
      :visible="importRuleDialogCfg.visible"
      @close="closeImportRuleDialog"
    />
    <global-algorithm-dialog
      v-if="globalAlgorithmDialogCfg.visible"
      :visible="globalAlgorithmDialogCfg.visible"
      @close="closeGlobalAlgorithmDialog"
    />
  </div>
</template>

<script >
import stormService from "@/api/monitor/netStormSetting.js";
import AlarmLevelDialog from "@/app/components/alarm/levelDialog/index.vue";
import { getAlarmLevelDialogCfg } from "@/app/components/alarm/levelDialog/utils/config";
import ImportRuleDialog from "./components/importRuleDialog/index.vue";
import GlobalAlgorithmDialog from "./components/globalAlgorithmDialog/index.vue";
import { getImportRuleDialogCfg, getGlobalAlgorithmDialogCfg } from "./utils/config";
import { exportRules } from "./utils/request";

export default {
  name: "sampling",
  components: {
    AlarmLevelDialog,
    ImportRuleDialog,
    GlobalAlgorithmDialog,
  },
  computed: {},
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "storm_config_change",
        },
        columns: [
          {
            name: "label",
            label: "告警规则",
            width: 200,
            type: "router",
            router: { name: "stormSettingPreview", params: "id" },
          },
          {
            name: "alarmLevel",
            label: "告警等级",
            type: "template",
            enum: "monitor_detector_level",
            width: 115,
            widthFixed: true
          },
          {
            name: "enable",
            label: "规则状态",
            type: "template",
            options: [{label: '启用', value: true}, {label: '停用', value: false}],
            width: 100,
          },
          {
            name: "interval",
            label: "监测频率(S)",
            width: 100,
          },
          {
            name: "stormRate",
            label: "触发门限(%)",
            width: 100,
          },
          {
            name: "deviceCount",
            label: "资源数量",
            width: 100,
          },
          {
            name: "portCount",
            label: "端口数量",
            width: 100,
          },
          {
            name: "vlanCount",
            label: "VLAN数量",
            width: 100,
          },
          {
            name: "updatedTime",
            label: "更新时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          // { name: "collectorCount", label: "对象总数", width: 250 },
        ],
        operation: {
          actions: [
            {
              label: "启用",
              icon: "start",
              act: this.enDisableReportRule,
              permission: "monitor:netStorm:enable",
              hide: true,
              validate: (row, index) => {
                return row.enable == false;
              },
            },
            {
              label: "停用",
              icon: "stop",
              act: this.enDisableReportRule,
              permission: "monitor:netStorm:enable",
              hide: true,
              validate: (row, index) => {
                return row.enable == true;
              },
            },
            {
              label: "修改",
              icon: "edit",
              permission: "monitor:netStorm:edit",
              act: this.openEdit,
              validate: (row, index) => {
                return row.enable == false;
              },
            },
            {
              name: "editLevel",
              label: "修改告警等级",
              icon: "&#xe6f2;",
              permission: "monitor:netStorm:edit",
              act: this.showEditLevelDialog,
            },
            {
              label: "删除",
              icon: "delete",
              permission: "monitor:netStorm:del",
              act: this.deleteOne,
              validate: (row, index) => {
                return row.enable == false;
              },
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      exporting: false,
      alarmLevelCfg: getAlarmLevelDialogCfg(),
      importRuleDialogCfg: getImportRuleDialogCfg(),
      globalAlgorithmDialogCfg: getGlobalAlgorithmDialogCfg(),
    };
  },
  methods: {
    getTramAlarmStatusColor(status) {
      if (status) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    loadPage(config) {
      // config.type = "sampling";
      stormService.page(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$error("查询失败", res);
        }
      });
    },
    addClick() {
      this.$toPage({
        name: "stormSettingAdd",
      });
    },
    confirmAdd() {
      this.$refs.add.validate((valid, params) => {
        if (valid) {
          // appAccoutService
          //   .create(this.add.data)
          //   .then((res) => {
          //     if (res.status == 200) {
          //       this.$refs.table.reloadData();
          //       this.$success("保存成功");
          //     } else {
          //       this.$error("保存失败", res);
          //     }
          //     this.closeAdd();
          //   })
          //   .catch((err) => {
          //     this.$error("保存失败", err);
          //   });
        }
      });
    },
    closeAdd() {
      this.add.data = { type: "sampling", ip: "", ipRange: [] };
    },
    openEdit({ id }) {
      this.$toPage({
        name: "stormSettingEdit",
        params: {
          id,
        },
      });
    },
    confirmEdit() {
      // appAccoutService
      //   .update(this.edit.data)
      //   .then((res) => {
      //     if (res.status == 200) {
      //       this.$refs.table.reloadData();
      //       this.$success("更新成功");
      //       this.closeEdit();
      //     } else {
      //       this.$error("更新失败", res);
      //     }
      //   })
      //   .catch((err) => {
      //     this.$error("更新失败", err);
      //   });
    },
    closeEdit() {
      this.edit.data = {};
    },
    deleteOne(row) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        cancelButtonClass: "el-button--mini",
        confirmButtonClass: "el-button--mini",
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning",
      })
        .then(() => {
          stormService
            .deleteItem(row.id)
            .then((res) => {
              if (res.status == 200) {
                this.$refs.table.reloadData();
                this.$success("删除成功");
              } else {
                this.$error("删除失败", res);
              }
            })
            .catch((err) => {
              this.$error("删除失败", err);
            });
        })
        .catch((err) => {});
    },

    enDisableReportRule(row) {
      stormService.enable(row.id).then((res) => {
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

    batchDel() {
      let selection = this.$refs.table.getSelection();
      // if (selection.some((item) => item.enable)) {
      //   this.$message({
      //     message: "请关闭已启用的规则",
      //     type: "warning",
      //   });
      //   return;
      // }
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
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
          stormService.deleteItem(this.multipleSelection).then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.$refs.table.reloadData();
            } else {
              this.$message({
                message: "删除失败:" + res.message,
                type: "error",
              });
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

    openImportRuleDialog() {
      this.importRuleDialogCfg.visible = true;
    },

    closeImportRuleDialog() {
      this.importRuleDialogCfg = getImportRuleDialogCfg();
    },

    async exportRules() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再进行导出",
          type: "warning",
        });
        return;
      }

      const ruleIds = selection.map((item) => item.id);

      this.exporting = true;
      exportRules({ ruleIds })
        .then((res) => {
          this.$success("导出成功");
        })
        .catch((err) => {
          this.$error("导出失败", err);
        })
        .finally(() => {
          this.exporting = false;
        });
    },

    openGlobalAlgorithmDialog() {
      this.globalAlgorithmDialogCfg.visible = true;
    },

    closeGlobalAlgorithmDialog() {
      this.globalAlgorithmDialogCfg = getGlobalAlgorithmDialogCfg();
    },

    showEditLevelDialog(row) {
      this.alarmLevelCfg.visible = true;
      this.alarmLevelCfg.loading = true;

      return stormService
        .getInfo(row.id)
        .then(async (res) => {
          if (res.status === 200) {
            this.alarmLevelCfg.data = {
              ...res.data,
              level: res.data.alarmLevel,
            };
          } else {
            this.$errorTip(res.message);
            this.closeEditLevelDialog();
          }
        })
        .finally(() => {
          this.alarmLevelCfg.loading = false;
        });
    },

    closeEditLevelDialog() {
      this.alarmLevelCfg = getAlarmLevelDialogCfg();
    },

    saveAlarmLevel(args = {}) {
      this.alarmLevelCfg.cfmBtnLoading = true;

      const { form } = args;

      stormService
        .updateAlarmLevel({ ...form, alarmLevel: form.level })
        .then((res) => {
          if (res.status === 200) {
            this.$message({
              message: "保存成功",
              type: "success",
            });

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
