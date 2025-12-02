import {mapState} from "vuex";
import backupService from "@/api/systemSetting/database/backupService.js";
import aboutService from "@/api/systemSetting/about/aboutService.js";

import {
  cycleOptions,
  timePickerOptions,
  daysOfWeekOptions,
  daysOfMonthOptions,
  overallOptions,
} from "./config/index.js";
import HiteRadioGroup from "@/components/hite/radio-group/main.vue";

export default {
  name: 'databackup',
  components: {HiteRadioGroup},
  created() {
    this.queryLicense()
  },
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "db_backup_record_change"
        },
        columns: [{name: "version", label: "版本号", width: 180, widthFixed: true},
          {name: "time", label: "数据备份时间", type: Date, width: 180, widthFixed: true},
          {name: "name", label: "文件存放路径", width: 120, sortable: false},
          {name: "size", label: "占用空间", type: "template", width: 200, widthFixed: true},
          {
            name: "overall",
            label: "备份模式",
            type: "enum",
            options: overallOptions,
            width: 150,
            widthFixed: true
          },
          {
            name: "state",
            label: "状态",
            type: "template",
            options: [{label: '成功', value: 'SUCCEED', color: 'green'}, {
              label: '失败',
              value: 'FAILED',
              color: 'red'
            }, {label: '进行中', value: 'RUNNING', color: 'orange'}],
            width: 150,
            widthFixed: true
          }
        ],
        operation: {
          width: 100,
          actions: [
            {label: "下载", icon: "&#xe6fb;", act: this.download, validate: (row) => row.state === "SUCCEED"},
            {label: "还原", icon: "&#xe652;", act: this.restoreBackup, validate: (row) => row.state === "SUCCEED"},
            {label: "删除", icon: "delete", permission: "db:backup:del", act: this.delBackup}
          ]
        },
        sort: {column: 'time', order: 'desc'},
      },
      page: [],
      dialogSettingBackupVisible: false,
      settingFormLoading: false,
      settingForm: {
        cycle: "day",
        dayOfWeek: null,
        dayOfMonth: null,
        time: null,
        enable: false,
        overall: false
      },
      cycleOptions,
      timePickerOptions,
      daysOfWeekOptions,
      daysOfMonthOptions,
      overallOptions,
      settingRules: {
        time: [{required: true, message: "不能为空", trigger: "change"}],
      },
      dialogRestoreVisible: false,
      restoreForm: {},
      manualBackupLoading: false,
      dialogManualVisible: false,
      manualForm: {
        overall: false
      }
    };
  },
  computed: {
    ...mapState({
      aboutConfig: state => state.app.config.about.config,
    }),
  },
  methods: {
    loadPage(config) {
      backupService.queryBackupList(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    queryLicense() {
      aboutService.queryLicense().then(res => {
        if (res.status == 200) {
          this.restoreForm = res.data
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    showCycleDate() {
      this.settingFormLoading = true
      this.dialogSettingBackupVisible = true
      backupService.getBackupSettings().then(res => {
        if (res.status == 200) {
          this.settingFormLoading = false
          this.settingForm = res.data
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    closeSettingDialog() {
      this.dialogSettingBackupVisible = false
      this.settingForm = {
        cycle: "day",
        dayOfWeek: null,
        dayOfMonth: null,
        time: null,
        enable: false,
        overall: false
      }
    },
    confirmSetting() {
      this.$refs.settingForm.validate(valid => {
        if (valid) {
          backupService.editBackupSettings(this.settingForm).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              this.closeSettingDialog()
            } else {
              this.$errorTip("保存失败:" + res.message);
            }
          })
        } else {
          return false
        }
      })
    },
    cycleChange(val) {
      this.settingForm.time = "";
    },
    batchDelBackup() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const ids = selection.map(item => item.id);
        backupService.deleteBackup(ids).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip('删除失败:' + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    delBackup(row) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        backupService.deleteBackup([row.id]).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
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
    download(row) {
      backupService.download([row.id])
    },
    restoreBackup() {
      this.dialogRestoreVisible = true
    },
    closeRestoreDialog() {
      this.dialogRestoreVisible = false
    },
    showManualDialog() {
      this.dialogManualVisible = true
    },
    closeManualDialog() {
      this.dialogManualVisible = false
      this.manualForm = {
        overall: false
      }
    },
    confirmManual() {
      this.manualBackupLoading = true
      backupService.manualBackup(this.manualForm).then(res => {
        if (res.status === 200) {
          this.$message({
            message: "开始备份",
            type: 'success'
          });
          this.closeManualDialog();
        } else {
          this.$errorTip("备份失败:" + res.message);
        }
      }).finally(() => {
        this.manualBackupLoading = false
      })
    }
  },
};
