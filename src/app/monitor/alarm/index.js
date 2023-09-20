import LeftRightTemplate from '@/components/template/left-right-template';
import alarmService from '@/api/monitor/alarmService.js'
import fileService from "@/api/file/fileService.js";

export default {
  name: 'alarm',
  components: {
    LeftRightTemplate
  },
  data(){
    return {
      alarmTreeData: [{
        id: -1,
        label: '所有告警',
        children: [{
          id: 1,
          label: '实时告警',
        }, {
          id: 2,
          label: '历史告警',
        }]
      }],
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      confirmForm: {
        alarmId: null,
        confirmInfo: "",
        fileCode: "",
        fileName: ""
      },
      config: {
        alarmStatus: null
      },
      currTreeId: -1,
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "alarm_change"
        },
        columns:[
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:80},
          { name: "alarmLabel", label: "告警名称", width:120, type:"router", router: {name: "alarmDetail", params: "id"}},
          { name: "alarmType", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:80}, 
          { name: "resourceLabel", label: "资源名称", width:120, type:"router", router: {name: "resourceView", params: [{ paramKey: 'meta',  key: "resourceClass"}, {template: "resource"}, { paramKey: 'id', key: "resourceId"}]}},
          { name: "alarmTime", label: "告警时间", type: Date, width:100},
          { name: "duration", label: "持续时间", width:100, search: false },
          { name: "recoverTime", label: "恢复时间", type: Date, width:100},
          { name: "recoverReason", label: "恢复原因", type: 'enum', enum: "alarm_recover_reason", width:80},
          { name: "detectorLabel", label: "告警规则", width:120, type:"router", router: {name: "alarmRuleDetail", params: { paramKey: 'id', key: "detectorId"}}},
          { name: "confirmStatus", label: "确认状态", type:"template", enum: "alarm_confirm_status", search: false, sortable: false, width:80}],
        operation:{
          width: 70,
          actions: [
            {label: "确认", icon: "&#xe631;", permission: "monitor:alarmRule:edit", isPermission: false, act: this.popConfirmAlarm},
            {label: "恢复", icon: "&#xe630;", permission: "monitor:alarmRule:del", isPermission: false, act: this.recoverAlarm, validate:(row, index)=>{
              return row.alarmStatus == 'ALARM';
            }}
          ]
        },
        sort: { column: 'alarmTime', order: 'desc'},
        stripe: false
      },
      alarmTableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "alarm_change"
        },
        columns:[
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:80},
          { name: "alarmLabel", label: "告警名称", width:120, type:"router", router: {name: "alarmDetail", params: "id"}},
          { name: "alarmType", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:80}, 
          { name: "resourceLabel", label: "资源名称", width:120, type:"router", router: {name: "resourceView", params: [{ paramKey: 'meta',  key: "resourceClass"}, {template: "resource"}, { paramKey: 'id', key: "resourceId"}]}},
          { name: "alarmTime", label: "告警时间", type: Date, width:100},
          { name: "duration", label: "持续时间", width:100, search: false },
          { name: "detectorLabel", label: "告警规则", width:120, type:"router", router: {name: "alarmRuleDetail", params: { paramKey: 'id', key: "detectorId"}}},
          { name: "confirmStatus", label: "确认状态", type:"template", enum: "alarm_confirm_status", search: false, sortable: false, width:80}],
        operation:{
          width: 70,
          actions: [
            {label: "确认", icon: "&#xe631;", permission: "monitor:alarmRule:edit", isPermission: false, act: this.popConfirmAlarm},
            {label: "恢复", icon: "&#xe630;", permission: "monitor:alarmRule:del", isPermission: false, act: this.recoverAlarm}
          ]
        },
        sort: { column: 'alarmTime',order: 'desc'},
        stripe: false
      },
      recoverTableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "alarm_change"
        },
        columns:[
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:80},
          { name: "alarmLabel", label: "告警名称", width:120, type:"router", router: {name: "alarmDetail", params: "id"}},
          { name: "alarmType", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:80}, 
          { name: "resourceLabel", label: "资源名称", width:120, type:"router", router: {name: "resourceView", params: [{ paramKey: 'meta',  key: "resourceClass"}, {template: "resource"}, { paramKey: 'id', key: "resourceId"}]}},
          { name: "alarmTime", label: "告警时间", type: Date, width:100},
          { name: "duration", label: "持续时间", width:100, search: false },
          { name: "recoverTime", label: "恢复时间", type: Date, width:100},
          { name: "recoverReason", label: "恢复原因", type: 'enum', enum: "alarm_recover_reason", width:80},
          { name: "detectorLabel", label: "告警规则", width:120, type:"router", router: {name: "alarmRuleDetail", params: { paramKey: 'id', key: "detectorId"}}},
          { name: "confirmStatus", label: "确认状态", type:"template", enum: "alarm_confirm_status", search: false, sortable: false, width:80}],
        operation:{
          width: 55,
          actions: [
            {label: "确认", icon: "&#xe631;", permission: "monitor:alarmRule:edit", isPermission: false, act: this.popConfirmAlarm}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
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
    this.config.alarmStatus = this.currTreeId === -1? null: this.currTreeId === 1? 'ALARM': 'RECOVER'
    this.initAlarmCount();
  },
  mounted() {
    this.$nextTick(() => {
      this.$refs.tree.setCurrentKey(this.currTreeId);
    })
  },
  methods: {
    loadPage(config){
      config = {...this.config, ...config}
      alarmService.queryAlarmList(config).then(res => {
        if(res.status == 200) {
          if(res.data.rows && res.data.rows.length > 0) {
            res.data.rows.forEach(item => {
              this.$set(item, 'duration', this.alarmDuration(item.alarmStatus == 'ALARM'? new Date().getTime(): item.recoverTime, item.alarmTime))
            })
          }
          this.page = res.data.rows
          if(this.currTreeId === -1) {
            this.tableConfig.total = res.data.total
          } else if(this.currTreeId === 1) {
            this.alarmTableConfig.total = res.data.total
          } else {
            this.recoverTableConfig.total = res.data.total
          }
          this.isBeeper = true
        } else {
          this.$message.error(res.message);
        }
      })
    },
    initAlarmCount() {
      // 更新树节点的数量
      alarmService.getAlarmCount().then(res => {
        if(res.status == 200) {
          this.alarmTreeData[0].label = '所有告警 (' + res.data.sum + ')'
          this.alarmTreeData[0].children[0].label = '实时告警 (' + res.data.alarmCount + ')'
          this.alarmTreeData[0].children[1].label = '历史告警 (' + res.data.recoverCount + ')'
        } else {
          this.$message.error(res.message);
        }
      })
    },
    nodeClick(data,node) {
      this.currTreeId = data.id
      this.config.alarmStatus = this.currTreeId === -1? null: this.currTreeId === 1? 'ALARM': 'RECOVER'
      this.isBeeper = false
      this.$nextTick(() => {
        this.$refs.table.reloadData();
      })
    },
    refreshDuration() {
      if(this.page && this.page.length > 0) {
        this.page.forEach(item => {
          item.duration = this.alarmDuration(item.alarmStatus == 'ALARM'? new Date().getTime(): item.recoverTime, item.alarmTime)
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
    batchRecoverAlarm() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量恢复',
          type: 'warning'
        });
        return
      }
      this.doRecoverAlarm(selection.map(item => item.id).join(','))
    },
    recoverAlarm({id}) {
      this.doRecoverAlarm(id)
    },
    doRecoverAlarm(ids) {
      this.$confirm('确认恢复吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        alarmService.recoverAlarm(ids).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '恢复成功',
              type: 'success',
            });
          } else {
            this.$message.error(res.message);
          } 
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })        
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
    }
  },
};