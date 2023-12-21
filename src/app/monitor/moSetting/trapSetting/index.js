import trapSettingService from '@/api/monitor/trapSettingService.js';

export default {
  name: 'trapSetting',
  components: {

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
            if (row.level == "1") {
              return { color: "#44B2FF"}
            } else if (row.level == "2") {
              return { color: "#F2EB40"}
            } else if (row.level == "3") {
              return { color: "#F88240"}
            } else if (row.level == "4") {
              return { color: "#AC2DE9"}
            } else if (row.level == "5") {
              return { color: "#F84040"}
            }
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
          { name: "version", label: "版本", width:80, type:"enum", options:[{ label: 'V1', value: 'V1' }, { label: 'V2C/V3', value: 'V2C' }]},
          { name: "enable", label: "状态", type:"template", options:[{value: 1, label: "启用"}, {value: 0, label: "停用"}], width:80}, 
          { name: "level", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:80},
        ],
        operation:{
          width: 150,
          actions: [
            {label: "启用", icon: "start", act: this.enDisableReportRule, hide: true, validate:(row, index)=>{
              return row.enable == false;
            }},
            {label: "停用", icon: "stop", act: this.enDisableReportRule, hide: true, validate:(row, index)=>{
              return row.enable == true;
            }},
            {name: 'edit', label: "编辑", icon: "edit", act: this.trapSettingEdit, validate:(row, index)=>{
              return row.enable == false;
            }},
            {label: "删除", icon: "delete", act: this.delReportRule, validate:(row, index)=>{
              return row.enable == false;
            }}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
      dialogReceiveVisible: false,
      form: {
        enable: true,
        validity: 0,
        port: '',
        ip: '',
        community: '',
        config: {},
      },
      ports: [],
      ips: [],
      communitys: [],
      oidList: [],
      rules: {
        port: [
          { required: true, message: '请选择端口', trigger: 'change' }
        ],
        validity: [
          { required: true, message: '请输入保存时间', trigger: 'blur' }
        ],
        // ip: [
        //   { required: true, message: '请选择IP', trigger: 'change' }
        // ],
        // community: [
        //   { required: true, message: '请选择共同体名', trigger: 'change' }
        // ],
      },
      portOptions: [],
      communityOptions: [],
      trapReceiveTableConfig: {
        selectMode: false,
        columns: [
          { name: "oid", label: "oid", width: 100, type: 'input', sortable: false },
          { name: "label", label: "显示", width: 100, type: 'input', sortable: false },
        ],
        operation: {
          actions: [{ name: "delete", label: "删除", icon: "delete", act: this.delOption }]
        },
        sort: {},
      }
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
          this.$message.error(res.message);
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
    popReceiveDialog() {
      this.getTrapSetting().then(res => {
        this.dialogReceiveVisible = true
      })
    },
    getTrapSetting() {
      return trapSettingService.getTrapSetting().then(res => {
        if(res.status == 200) {
          this.form = res.data
          this.ips = []
          if(this.form.ip != null && this.form.ip != '') {
            this.ips = this.form.ip.split(',')
          }
          this.oidList = []
          if(this.form.config != null) {
            for (let [k, v] of Object.entries(this.form.config)) {
              this.oidList.push({
                oid: k,
                label: v
              })
            }
          }
          this.portOptions = []
          if(this.form.port != null && this.form.port != '') {
            const ports = this.form.port.split(',')
            this.ports = ports
            ports.forEach(p => {
              this.portOptions.push({
                label: p,
                value: p
              })
            })
          } else {
            this.ports = []
          }
          this.communityOptions = []
          if(this.form.community != null && this.form.community != '') {
            const communitys = this.form.community.split(',')
            this.communitys = communitys
            communitys.forEach(p => {
              this.communityOptions.push({
                label: p,
                value: p
              })
            })
          } else {
            this.communitys = []
          }
        } else {
          this.$message.error(res.message);
        }
      })
    },
    confirmReceive() {
      if(this.oidList != null && this.oidList.length > 0) {
        for(let val of this.oidList.values()) {
          if(val.oid == null || val.oid == '') {
            this.$message({
              message: '有OID解析的oid值漏填',
              type: 'warning',
            })
            return false
          }
          if(val.label == null || val.label == '') {
            this.$message({
              message: '有OID解析的显示值漏填',
              type: 'warning',
            })
            return false
          }
        }
      }
      this.form.port = this.ports?.join(',')
      this.form.ip = this.ips?.join(',')
      this.form.community = this.communitys?.join(',')
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.form.config = {}
          this.oidList.forEach(ol => {
            this.form.config[ol.oid + ''] = ol.label
          })
          trapSettingService.editTrapSetting(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              // this.$toPage({name: 'reportRule'}, true)
              this.getTrapSetting()
              this.dialogReceiveVisible = false
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          return false;
        }
      });
    },
    createItems() {
      this.oidList.push({
        oid: '',
        label: ''
      })
    },
    delOption(row, index) {
      this.oidList.splice(index, 1)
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
      this.$confirm('确认删除吗?', '提示', {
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
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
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
          this.$message({
            message: (row.enable == 1? '停用失败：': '启用失败：') + res.message,
            type: 'error'
          });
        }
      })
    },
    delReportRule(row) {
      if (row.enable) {
        this.$message({
          message: '报表规则启用状态，不能删除',
          type: 'warning'
        });
        return
      }
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        trapSettingService.deleteTrapAlarm([row.id]).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    changePortOptions(param) {
      if(param != null && param.length > 0) {
        param.forEach(p => {
          const index = this.portOptions.findIndex(po => po.value == p)
          if(index < 0) {
            this.portOptions.push({
              label: p,
              value: p
            })
          }
        })
      }
    },
    changeCommunityOptions(param) {
      if(param != null && param.length > 0) {
        param.forEach(p => {
          const index = this.communityOptions.findIndex(po => po.value == p)
          if(index < 0) {
            this.communityOptions.push({
              label: p,
              value: p
            })
          }
        })
      }
    }
  },
};
