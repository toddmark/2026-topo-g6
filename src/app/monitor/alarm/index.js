import alarmService from '@/api/monitor/alarmService.js'
import fileService from "@/api/file/fileService.js";
import { getString, tryParse } from "@/utils/index";

export default {
  name: 'alarm',
  components: {
  },
  data(){
    return {
      alarmTreeData: [{
        id: -1,
        label: '性能告警(0)',
        type: 'perf',
        children: [{
          id: 1,
          label: '当前告警(0)',
        }, {
          id: 2,
          label: '历史告警(0)',
        }]
      }, {
        id: -2,
        label: 'Trap告警(0)',
        type: 'trap',
        children: [{
          id: 1,
          label: '当前告警(0)',
        }, {
          id: 2,
          label: '历史告警(0)',
        }]
      }, {
        id: -3,
        label: 'Syslog告警(0)',
        type: 'syslog',
        children: [{
          id: 1,
          label: '当前告警(0)',
        }, {
          id: 2,
          label: '历史告警(0)',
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
        alarmType: 'perf',
        alarmStatus: null,
        filters: []
      },
      currTreeId: -1,
      currTreeType: 'perf',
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
          { name: "indicatorLabel", label: "指标名称", type: 'template', width:100, hidden: () => {
            return this.currTreeType !== 'perf'
          }},
          { name: "_content", label: "日志内容", search:false , hidden: () => {
            return this.currTreeType !== 'syslog'
          }},
          { name: "resourceName", label: "资源名称", width:120, type:"router", router: {name: "resourceShow", params: [{ paramKey: 'meta',  key: "resourceClass"} , {template: "resource"}, { paramKey: 'id', key: "resourceId"}]}, hidden: () => {
            return this.currTreeType !== 'trap'
          }},
          { name: "theme", label: "主题", type:"template", width:180, search: false, sortable: false, hidden: () => {
            return this.currTreeType !== 'trap'
          }},
          { name: "alarmTime", label: "告警时间", type: Date, width:180, widthFixed: true},
          { name: "duration", label: "持续时长", width:150, widthFixed: true, search: false, sortable: false },
          { name: "recoverTime", label: "恢复时间", type: Date, width:180, widthFixed: true, hidden: () => {
            return this.config.alarmStatus == 'ALARM'
          }},
          { name: "recoverReason", label: "恢复原因", type: 'enum', enum: "alarm_recover_reason", width:100, widthFixed: true, hidden: () => {
            return this.config.alarmStatus == 'ALARM'
          }}],
        operation:{
          width: 70,
          actions: [
            {label: "留言", icon: "&#xe631;", act: this.popConfirmAlarm},
            {label: "人工恢复", icon: "&#xe630;", act: this.recoverAlarm, validate:(row, index)=>{
              return row.alarmStatus == 'ALARM';
            }}
          ]
        },
        sort: { column: 'alarmTime', order: 'desc'},
      },
      tableConfigTrapSyslog: {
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
          { name: "indicatorLabel", label: "指标名称", type: 'template', width:100, hidden: () => {
            return this.currTreeType !== 'perf'
          }},
          { name: "_content", label: "日志内容", search:false , hidden: () => {
            return this.currTreeType !== 'syslog'
          }},
          { name: "resourceName", label: "资源名称", width:120, type:"router", router: {name: "resourceShow", params: [{ paramKey: 'meta',  key: "resourceClass"} , {template: "resource"}, { paramKey: 'id', key: "resourceId"}]}, hidden: () => {
            return this.currTreeType !== 'trap'
          }},
          { name: "theme", label: "主题", type:"template", width:180, search: false, sortable: false, hidden: () => {
            return this.currTreeType !== 'trap'
          }},
          { name: "alarmTime", label: "告警时间", type: Date, width:180, widthFixed: true},
          { name: "duration", label: "持续时长", width:150, widthFixed: true, search: false, sortable: false },
          { name: "recoverTime", label: "恢复时间", type: Date, width:180, widthFixed: true, hidden: () => {
            return this.config.alarmStatus == 'ALARM'
          }},
          { name: "recoverReason", label: "恢复原因", type: 'enum', options: [{
            label: '自动恢复',
            value: 'AUTO_RECOVER'
          }, {
            label: '人工恢复',
            value: 'ARTIFICIAL_RECOVER'
          }, {
            label: '规则更新',
            value: 'DETECTOR_UPDATE'
          }, {
            label: '规则移除',
            value: 'DETECTOR_REMOVE'
          }, {
            label: '规则停用',
            value: 'DETECTOR_STOP'
          }, {
            label: '资源停用',
            value: 'RESOURCE_STOP'
          }, {
            label: '资源删除',
            value: 'RESOURCE_DELETED'
          }], width:100, widthFixed: true, hidden: () => {
            return this.config.alarmStatus == 'ALARM'
          }}],
        operation:{
          width: 70,
          actions: [
            {label: "留言", icon: "&#xe631;", act: this.popConfirmAlarm},
            {label: "恢复", icon: "&#xe630;", act: this.recoverAlarm, validate:(row, index)=>{
              return row.alarmStatus == 'ALARM';
            }}
          ]
        },
        sort: { column: 'alarmTime', order: 'desc'},
      },
      page: [],
      isBeeper: false,
      dialogConfirmVisible: false,
      confirmRules: {
        confirmInfo: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      fileCategory: 'alarm',
      showTable: true,
      immediate: false,
      ifFirstTimeLoadOnActivated: true,
    }

  },
  computed: {
  },
  activated() {
    // 接收
    // alarmType -> this.currTreeType & this.config.alarmType
    const { alarmType, alarmLabel } = this.$route.params;

    if (alarmType) {
      this.currTreeType = alarmType;
      this.config.alarmType = alarmType;
      this.config.alarmStatus = null
    }

    if (alarmLabel) {
      this.$refs.table.search.mode = "keywords";
      this.$refs.table.search.keywords = alarmLabel;
      if (!this.ifFirstTimeLoadOnActivated) {
        this.$refs.table.onKeywordSearch();
      }
    }

    const ifHasValue = alarmType || alarmLabel;

    if (ifHasValue) {
      const currentNode = this.alarmTreeData.find((node) => node.type === this.currTreeType);
        
      if (currentNode) {
        this.currTreeId = currentNode.id;
        if (!this.ifFirstTimeLoadOnActivated) {
          this.$refs.tree.setCurrentKey(this.currTreeId);
        }
      }
    }

    if (this.ifFirstTimeLoadOnActivated) {
      this.ifFirstTimeLoadOnActivated = false;
      this.immediate = true;

      this.config.alarmStatus = null
      this.initAlarmCount();
      this.$refs.tree.setCurrentKey(this.currTreeId);
      this.$refs.table.onKeywordSearch();
    }

  },
  methods: {
    loadPage(config){
      config.filters = [...config.filters, ...this.config.filters]
      config = {...this.config, ...config}
      alarmService.queryAlarmList(config).then(res => {
        if(res.status == 200) {
          if(res.data.rows && res.data.rows.length > 0) {
            res.data.rows = res.data.rows.map(item => {
              this.$set(item, 'duration', this.__formatDuration(item.alarmTime, item.recoverTime))

              if (this.currTreeType === "syslog") {
                const alarmValue = tryParse(item.alarmValue);
                const _content = getString(alarmValue.content);

                item._content = _content;
              }

              return item;
            })
          }
          this.page = res.data.rows
          if(this.currTreeType == 'perf') {
            this.tableConfig.total = res.data.total
          } else {
            this.tableConfigTrapSyslog.total = res.data.total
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
          let perfCurrCount = 0
          let perfHisCount = 0
          let trapCurrCount = 0
          let trapHisCount = 0
          let syslogCurrCount = 0
          let syslogHisCount = 0
          if(data && data.length > 0) {
            data.forEach(d => {
              if(d.alarmType == 'syslog') {
                if(d.alarmStatus == 'ALARM') {
                  syslogCurrCount = d.count
                } else {
                  syslogHisCount = d.count
                }
                syslogSum += d.count
              } else if(d.alarmType == 'trap') {
                if(d.alarmStatus == 'ALARM') {
                  trapCurrCount = d.count
                } else {
                  trapHisCount = d.count
                }
                trapSum += d.count
              } else if(d.alarmType == 'perf') {
                if(d.alarmStatus == 'ALARM') {
                  perfCurrCount = d.count
                } else {
                  perfHisCount = d.count
                }
                perfSum += d.count
              }
            })
          }
          this.alarmTreeData[0].children[0].label = '当前告警 (' + perfCurrCount + ')'
          this.alarmTreeData[0].children[1].label = '历史告警 (' + perfHisCount + ')'
          this.alarmTreeData[1].children[0].label = '当前告警 (' + trapCurrCount + ')'
          this.alarmTreeData[1].children[1].label = '历史告警 (' + trapHisCount + ')'
          this.alarmTreeData[2].children[0].label = '当前告警 (' + syslogCurrCount + ')'
          this.alarmTreeData[2].children[1].label = '历史告警 (' + syslogHisCount + ')'
          // if(data && data.length > 0) {
          //   data.forEach(d => {
          //     if(d.alarmType == 'syslog') {
          //       if(d.alarmStatus == 'ALARM') {
          //         this.alarmTreeData[2].children[0].label = '当前告警 (' + d.count + ')'
          //       } else {
          //         this.alarmTreeData[2].children[1].label = '历史告警 (' + d.count + ')'
          //       }
          //       syslogSum += d.count
          //     } else if(d.alarmType == 'trap') {
          //       if(d.alarmStatus == 'ALARM') {
          //         this.alarmTreeData[1].children[0].label = '当前告警 (' + d.count + ')'
          //       } else {
          //         this.alarmTreeData[1].children[1].label = '历史告警 (' + d.count + ')'
          //       }
          //       trapSum += d.count
          //     } else if(d.alarmType == 'perf') {
          //       if(d.alarmStatus == 'ALARM') {
          //         this.alarmTreeData[0].children[0].label = '当前告警 (' + d.count + ')'
          //       } else {
          //         this.alarmTreeData[0].children[1].label = '历史告警 (' + d.count + ')'
          //       }
          //       perfSum += d.count
          //     }
          //   })
          // }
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
        this.currTreeType = data.type
      } else {
        this.currTreeType = node?.parent?.data?.type
      }
      if(this.currTreeType == 'perf') {
        this.tableConfig.pageNum = 1
      } else {
        this.tableConfigTrapSyslog.pageNum = 1
      }
      this.config.alarmType = this.currTreeType
      this.config.alarmStatus = this.currTreeId < 0? null: this.currTreeId === 1? 'ALARM': 'RECOVER'
      this.isBeeper = false
      this.showTable = false
      this.$nextTick(() => {
        this.showTable = true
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
