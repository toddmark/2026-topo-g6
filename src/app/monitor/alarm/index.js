import alarmService from '@/api/monitor/alarmService.js'
import fileService from "@/api/file/fileService.js";

export default {
  name: 'alarm',
  components: {
  },
  data(){
    return {
      alarmTreeData: [{
        id: -1,
        label: '性能告警',
        type: 'perf',
        children: [{
          id: 1,
          label: '当前告警',
        }, {
          id: 2,
          label: '历史告警',
        }]
      }, {
        id: -2,
        label: 'Trap告警',
        type: 'trap',
        children: [{
          id: 1,
          label: '当前告警',
        }, {
          id: 2,
          label: '历史告警',
        }]
      }, {
        id: -3,
        label: 'Syslog告警',
        type: 'syslog',
        children: [{
          id: 1,
          label: '当前告警',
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
        alarmStatus: null,
        filters: []
      },
      currTreeId: -1,
      multipleSelection: [],
      tableConfig: {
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
          { name: "alarmLabel", label: "告警名称", width:100, type:"router", router: {name: "alarmDetail", params: "id"}},
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:100, widthFixed: true},
          { name: "indicatorLabel", label: "指标名称", width:100, type:"template", router: {name: "metricsDetail", params: [{ paramKey: 'selectClass',  key: "resourceClass"} , { paramKey: 'id', key: "indicatorId"}]}},
          { name: "alarmTime", label: "告警时间", type: Date, width:180, widthFixed: true},
          { name: "duration", label: "持续时长", width:150, widthFixed: true, search: false, sortable: false },
          { name: "recoverTime", label: "恢复时间", type: Date, width:180, widthFixed: true},
          { name: "recoverReason", label: "恢复原因", type: 'enum', enum: "alarm_recover_reason", width:100, widthFixed: true},
          { name: "confirmStatus", label: "确认状态", type:"template", enum: "alarm_confirm_status", search: false, sortable: false, width:100, widthFixed: true}],
        operation:{
          width: 70,
          actions: [
            {label: "确认", icon: "&#xe631;", act: this.popConfirmAlarm},
            {label: "恢复", icon: "&#xe630;", act: this.recoverAlarm, validate:(row, index)=>{
              return row.alarmStatus == 'ALARM';
            }}
          ]
        },
        sort: { column: 'alarmTime', order: 'desc'},
      },
      alarmTableConfig: {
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
          { name: "alarmLabel", label: "告警名称", width:100, type:"router", router: {name: "alarmDetail", params: "id"}},
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:100, widthFixed: true},
          { name: "indicatorLabel", label: "指标名称", width:100, type:"template", router: {name: "metricsDetail", params: [{ paramKey: 'selectClass',  key: "resourceClass"} , { paramKey: 'id', key: "indicatorId"}]}},
          { name: "alarmTime", label: "告警时间", type: Date, width:180, widthFixed: true},
          { name: "duration", label: "持续时长", width:150, widthFixed: true, search: false, sortable: false },
          { name: "confirmStatus", label: "确认状态", type:"template", enum: "alarm_confirm_status", search: false, sortable: false, width:120, widthFixed: true}],
        operation:{
          width: 70,
          actions: [
            {label: "确认", icon: "&#xe631;", act: this.popConfirmAlarm},
            {label: "恢复", icon: "&#xe630;", act: this.recoverAlarm}
          ]
        },
        sort: { column: 'alarmTime',order: 'desc'},
      },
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
          { name: "alarmLabel", label: "告警名称", width:100, type:"router", router: {name: "alarmDetail", params: "id"}},
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:100, widthFixed: true},
          { name: "indicatorLabel", label: "指标名称", width:100, type:"template", router: {name: "metricsDetail", params: [{ paramKey: 'selectClass',  key: "resourceClass"} , { paramKey: 'id', key: "indicatorId"}]}},
          { name: "alarmTime", label: "告警时间", type: Date, width:180, widthFixed: true},
          { name: "duration", label: "持续时长", width:150, widthFixed: true, search: false, sortable: false },
          { name: "recoverTime", label: "恢复时间", type: Date, width:180, widthFixed: true},
          { name: "recoverReason", label: "恢复原因", type: 'enum', enum: "alarm_recover_reason", width:40},
          { name: "confirmStatus", label: "确认状态", type:"template", enum: "alarm_confirm_status", search: false, sortable: false, width:100, widthFixed: true}],
        operation:{
          width: 55,
          actions: [
            {label: "确认", icon: "&#xe631;", act: this.popConfirmAlarm}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
      isBeeper: false,
      dialogConfirmVisible: false,
      confirmRules: {
        confirmInfo: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      fileCategory: 'alarm'
    }

  },
  computed: {
  },
  created() {
    this.config.alarmStatus = this.currTreeId < 0? null: this.currTreeId === 1? 'ALARM': 'RECOVER'
    this.initAlarmCount();
  },
  mounted() {
    this.$nextTick(() => {
      this.$refs.tree.setCurrentKey(this.currTreeId);
    })
  },
  methods: {
    loadPage(config){
      config.filters = [...config.filters, ...this.config.filters]
      config = {...this.config, ...config}
      alarmService.queryAlarmList(config).then(res => {
        if(res.status == 200) {
          if(res.data.rows && res.data.rows.length > 0) {
            res.data.rows.forEach(item => {
              this.$set(item, 'duration', this.__formatDuration(item.alarmTime, item.recoverTime))
            })
          }
          this.page = res.data.rows
          if(this.currTreeId < 0) {
            this.tableConfig.total = res.data.total
          } else if(this.currTreeId === 1) {
            this.alarmTableConfig.total = res.data.total
          } else {
            this.recoverTableConfig.total = res.data.total
          }
          this.isBeeper = true
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    initAlarmCount() {
      // 更新树节点的数量
      alarmService.getAlarmCount().then(res => {
        if(res.status == 200) {
          const data = res.data
          let perfSum = 0
          let trapSum = 0
          let syslogSum = 0
          if(data && data.length > 0) {
            data.forEach(d => {
              if(d.alarmType == 'syslog') {
                if(d.alarmStatus == 'ALARM') {
                  this.alarmTreeData[2].children[0].label = '当前告警 (' + d.count + ')'
                } else {
                  this.alarmTreeData[2].children[1].label = '历史告警 (' + d.count + ')'
                }
                syslogSum += d.count
              } else if(d.alarmType == 'trap') {
                if(d.alarmStatus == 'ALARM') {
                  this.alarmTreeData[1].children[0].label = '当前告警 (' + d.count + ')'
                } else {
                  this.alarmTreeData[1].children[1].label = '历史告警 (' + d.count + ')'
                }
                trapSum += d.count          
              } else if(d.alarmType == 'perf') {
                if(d.alarmStatus == 'ALARM') {
                  this.alarmTreeData[0].children[0].label = '当前告警 (' + d.count + ')'
                } else {
                  this.alarmTreeData[0].children[1].label = '历史告警 (' + d.count + ')'
                }
                perfSum += d.count
              }
            })
          }
          this.alarmTreeData[0].label = '性能告警 (' + perfSum + ')'
          this.alarmTreeData[1].label = 'Trap告警 (' + trapSum + ')'
          this.alarmTreeData[2].label = 'Syslog告警 (' + syslogSum + ')'
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    nodeClick(data,node) {
      this.currTreeId = data.id
      this.config.filters = []
      if(this.currTreeId < 0) { 
        this.config.filters.push({column: 'alarmType', comparison: "EQ", params: data.type, condition: "AND"})
      } else {
        this.config.filters.push({column: 'alarmType', comparison: "EQ", params: node?.parent?.data?.type, condition: "AND"})
      }
      this.config.alarmStatus = this.currTreeId < 0? null: this.currTreeId === 1? 'ALARM': 'RECOVER'
      this.isBeeper = false
      this.$nextTick(() => {
        this.$refs.table.reloadData();
      })
    },
    refreshDuration() {
      if(this.page && this.page.length > 0) {
        this.page.forEach(item => {
          item.duration = this.__formatDuration(item.alarmTime, item.recoverTime)
        })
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
              // this.$message.error(res.message);
              this.$errorTip(res.message)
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
            // this.$message.error(res.message);
            this.$errorTip(res.message)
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
            // this.$message.error(res.message);
            this.$errorTip(res.message)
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