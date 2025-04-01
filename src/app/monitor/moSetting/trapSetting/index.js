import trapSettingService from '@/api/monitor/trapSettingService.js';
import AlarmLevelDialog from "@/app/components/alarm/levelDialog/index.vue";
import { getAlarmLevelDialogCfg } from "@/app/components/alarm/levelDialog/utils/config";

export default {
  name: 'trapSetting',
  components: {
    AlarmLevelDialog,
  },
  computed: {
  },
  data(){
    return {
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "monitor_trap_alarm_change"
        },
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'level') {
            return { color: this.$$hiteConfig.alarm.config.alarmLevelColor[row.level] }
          } else if(column.property == 'enable') {
            if (row.enable) {
              return { color: "#59E443"}
            } else {
              return { color: "#E46043"}
            }
          }
        },
        columns:[
          { name: "label", label: "告警规则", width:120, type:"router", router: {name: "trapSettingDetail", params: "id"}},
          { name: "level", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:115, widthFixed: true },
          { name: "enable", label: "规则状态", type:"template", options:[{value: 1, label: "启用"}, {value: 0, label: "停用"}], width:100, widthFixed: true },
          { name: "version", label: "SNMP版本", width:120, widthFixed: true, type:"enum", options:[{ label: 'V1', value: 'V1' }, { label: 'V2C/V3', value: 'V2C' }]},
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true, hideQuickFilter: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}
        ],
        operation:{
          width: 150,
          actions: [
            {label: "启用", icon: "start", permission: "monitor:logRule:enable", act: this.enDisableReportRule, hide: true, validate:(row, index)=>{
              return row.enable == false;
            }},
            {label: "停用", icon: "stop", permission: "monitor:logRule:enable", act: this.enDisableReportRule, hide: true, validate:(row, index)=>{
              return row.enable == true;
            }},
            {name: 'edit', label: "编辑", icon: "edit", permission: "monitor:logRule:edit", act: this.trapSettingEdit, validate:(row, index)=>{
              return row.enable == false;
            }},
            { name: "editLevel", label: "修改告警等级", icon: "&#xe6f2;", act: this.showEditLevelDialog, },
            {label: "删除", icon: "delete", permission: "monitor:logRule:del", act: this.delReportRule, validate:(row, index)=>{
              return row.flag == "1" && row.enable == false;
            }}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
      dialogSettingTrapVisible: false,
      settingTrapForm: {
        trap_alarm_validity: this.$$hiteConfig.alarm.config.trap_alarm_validity,
        trap_validity: this.$$hiteConfig.alarm.config.trap_validity,
      },
      settingTrapFormLoading: false,
      settingTrapRules: {
        trap_alarm_validity: { required: true, message: "不能为空", trigger: "change" },
        trap_validity: { required: true, message: "不能为空", trigger: "change" },
      },
      alarmLevelCfg: getAlarmLevelDialogCfg(),
    }
  },
  created() {
    // this.init();
  },
  methods: {
    getTrapAlarmList(config) {
      trapSettingService.queryTrapAlarmList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    getTramAlarmStatusColor(status) {
      if (status) {
        return "green-column"
      } else {
        return "red-column"
      }
    },
    addTrapSetting() {
      this.$toPage({
        name: 'trapSettingAdd'
      });
    },
    trapSettingEdit({id}) {
      this.$toPage({
        name: 'trapSettingEdit',
        params: {
          id
        }
      })
    },
    batchDelTrapSetting() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      // selection = selection.filter(sel => sel.enable == false)
      // if(selection.length === 0) {
      //   this.$message({
      //     message: '没有停用规则，不能进行删除',
      //     type: 'warning'
      //   });
      //   return
      // }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        trapSettingService.deleteTrapAlarm(this.multipleSelection).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    enDisableReportRule(row) {
      trapSettingService.enDisableTrapAlarm(row.id).then(res => {
        if(res.status === 200) {
          this.$message({
            message: row.enable == 1? '停用成功': '启用成功',
            type: 'success'
          });
          this.$refs.table.reloadData();
        } else {
          // this.$message({
          //   message: (row.enable == 1? '停用失败：': '启用失败：') + res.message,
          //   type: 'error'
          // });
          this.$errorTip((row.enable == 1? '停用失败：': '启用失败：') + res.message);
        }
      })
    },
    delReportRule(row) {
      if (row.enable) {
        this.$message({
          message: '告警规则启用状态，不能删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        trapSettingService.deleteTrapAlarm([row.id]).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    settingTrap() {
      this.settingTrapFormLoading = true
      this.dialogSettingTrapVisible = true
      trapSettingService.getSetting().then(res => {
        if (res.status == 200) {
          this.settingTrapFormLoading = false
          if(res.data.trap_alarm_validity == null) {
            this.settingTrapForm.trap_alarm_validity = this.$$hiteConfig.alarm.config.trap_alarm_validity
          } else {
            this.settingTrapForm.trap_alarm_validity = res.data.trap_alarm_validity
          }
          if(res.data.trap_validity == null) {
            this.settingTrapForm.trap_validity = this.$$hiteConfig.alarm.config.trap_validity
          } else {
            this.settingTrapForm.trap_validity = res.data.trap_validity
          }
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    closeSettingTrapDialog() {
      this.dialogSettingTrapVisible = false
      this.settingTrapForm.trap_alarm_validity = this.$$hiteConfig.alarm.config.trap_alarm_validity
      this.settingTrapForm.trap_validity = this.$$hiteConfig.alarm.config.trap_validity
    },
    confirmSettingTrap() {
      trapSettingService.updateSetting(this.settingTrapForm).then(res => {
        if (res.status === 200) {
          this.$message({
            message: "保存成功",
            type: 'success'
          });
          this.closeSettingTrapDialog()
        } else {
          this.$errorTip("保存失败:" + res.message);
        }
      })
    },
    showEditLevelDialog(row) {
      this.alarmLevelCfg.visible = true;
      this.alarmLevelCfg.data = row;
    },
    closeEditLevelDialog() {
      this.alarmLevelCfg = getAlarmLevelDialogCfg();
    },
    saveAlarmLevel(args = {}) {
      this.alarmLevelCfg.cfmBtnLoading = true;

      const { form } = args;

      trapSettingService
        .updateAlarmLevel(form)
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
