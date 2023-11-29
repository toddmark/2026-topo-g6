import alarmService from '@/api/monitor/alarmService.js'
import fileService from "@/api/file/fileService.js";

export default {
  name: 'alarmHistoryPage',
  data(){
    return {
      confirmForm: {
        alarmId: null,
        confirmInfo: "",
        fileCode: "",
        fileName: ""
      },
      config: {
        alarmStatus: 'RECOVER',
        resourceId: null,
        detectorId: null
      },
      multipleSelection: [],
      recoverTableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "alarm_change"
        },
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'resourceLabel' || column.property == 'detectorLabel') {
            return { color: "#18AFFF"}
          }
        },
        columns:[
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:100, widthFixed: true},
          { name: "alarmLabel", label: "告警名称", width:120, type:"router", router: {name: "alarmDetail", params: "id"}},
          { name: "alarmType", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:120, widthFixed: true}, 
          { name: "resourceLabel", label: "资源名称", width:120, type:"template"},
          { name: "alarmTime", label: "告警时间", type: Date, width:160, widthFixed: true},
          { name: "duration", label: "持续时间", width:125, widthFixed: true, search: false, sortable: false },
          { name: "recoverTime", label: "恢复时间", type: Date, width:180, widthFixed: true},
          { name: "recoverReason", label: "恢复原因", type: 'enum', enum: "alarm_recover_reason", width:80},
          { name: "detectorLabel", label: "告警规则", width:120, type:"template"},
          { name: "confirmStatus", label: "确认状态", type:"template", enum: "alarm_confirm_status", search: false, sortable: false, width:120, widthFixed: true}],
        operation:{
          width: 55,
          actions: [
            {label: "确认", icon: "&#xe631;", act: this.popConfirmAlarm}
          ]
        },
        sort: { column: 'alarmTime',order: 'desc'},
      },
      page: [],
      isBeeper: false,
      dialogConfirmVisible: false,
      confirmRules: {
        confirmInfo: [
          { required: true, message: '请输入确认信息', trigger: 'blur' }
        ],
      },
      fileCategory: 'alarm'
    }

  },
  computed: {
  },
  created() {
    this.config.resourceId = this.$route.params.resourceId
    this.config.detectorId = this.$route.params.detectorId
  },
  methods: {
    loadPage(config){
      config = {...this.config, ...config}
      alarmService.queryAlarmList(config).then(res => {
        if(res.status == 200) {
          if(res.data.rows && res.data.rows.length > 0) {
            res.data.rows.forEach(item => {
              this.$set(item, 'duration', this.__formatDuration(item.alarmTime, item.recoverTime))
            })
          }
          this.page = res.data.rows
          this.recoverTableConfig.total = res.data.total
          this.isBeeper = true
        } else {
          this.$message.error(res.message);
        }
      })
    },
    refreshDuration() {
      if(this.page && this.page.length > 0) {
        this.page.forEach(item => {
          item.duration = this.__formatDuration(item.alarmTime, item.recoverTime)
        })
      }
    },
    getLevelStatusColor(level) {
      if (level == "1") {
        return "hint"
      } else if (level == "2") {
        return "general"
      } else if (level == "3") {
        return "lurgency"
      } else if (level == "4") {
        return "senior"
      } else if (level == "5") {
        return "urgency"
      }
    },
    getConfirmStatusColor(status) {
      if (status == "2") {
        return ""
      } else {
        return "#339F28"
      }
    },
    //参数是告警时间，返回的是告警时长
    alarmDuration(time1, time2) {
      let now = Math.floor((time1 - time2) / 1000);
      let h = 0;
      let m = 0;
      let s = 0;
      let d = 0;
      if (now < 60) {
        s = now
        return (s + "秒")
      } else if (now >= 60 && now < 3600) {
        m = Math.floor(now / 60)
        s = now % 60
        return (m + "分" + s + "秒")
      } else if (now >= 3600 && now < 86400) {
        h = Math.floor(now / 3600)
        m = Math.floor((now % 3600) / 60)
        s = now % 60
        return (h + "时" + m + "分" + s + "秒")
      } else {
        d = Math.floor(now / 86400)
        h = Math.floor((now % 86400) / 3600)
        m = Math.floor((now % 3600) / 60)
        s = now % 60
        return (d + "天" + h + "时" + m + "分" + s + "秒")
      }
    },
    popConfirmAlarm({id}) {
      this.confirmForm.alarmId = id
      this.confirmForm.confirmInfo = ""
      this.confirmForm.fileCode = ""
      this.confirmForm.fileName = ""
      this.dialogConfirmVisible = true
    },
    confirmAlarm() {
      this.$refs.confirmForm.validate(async (valid) => {
        if (valid) {
          if(this.confirmForm.fileCode) {
            await fileService.confirmUpload(this.confirmForm.fileCode)
          }
          alarmService.confirmAlarm(this.confirmForm).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '确认成功',
                type: 'success',
              });
              this.dialogConfirmVisible = false
            } else {
              this.$message.error(res.message);
            } 
          })
        } else {
          return false
        }
      })
    },
    uploadFile() {
      this.$refs.fileInput.click()
    },
    fileChange(e) {
      const file = e.target.files[0]
      if(file) {
        const mb = file.size / (1024 * 1024)
        if(mb > 5) {
          this.$message({
            message: '文件不能超过5M，请重新上传！',
            type: 'warning'
          });
          return
        }
        const formData = new FormData()
        formData.append('file', file)
        fileService.upload(formData, this.fileCategory).then(res => {
          if (res.status == 200) {
            this.confirmForm.fileCode = res.data
            const pos = this.$refs.fileInput.value.lastIndexOf("\\")
            this.confirmForm.fileName = this.$refs.fileInput.value.substring(pos + 1)
          } else {
            this.$message.error(res.message);
          }
        })
      }
    },
    removeFile() {
      this.confirmForm.fileCode = ""
      this.confirmForm.fileName = ""
    },
    clickTip(msg) {
      this.$message({
        message: msg,
        type: 'warning'
      });
      return
    }
  },
};