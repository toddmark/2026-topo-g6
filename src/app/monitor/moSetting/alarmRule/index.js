import LeftRightTemplate from '@/components/template/left-right-template';
import alarmRuleService from '@/api/monitor/moSetting/alarmRule/alarmRuleService.js';
import ResourceTree from '@/app/components/resourceTree'

export default {
  name: 'alarmRule',
  components: {
    LeftRightTemplate,
    ResourceTree
  },
  computed: {
  },
  activated() {
    this.$refs.table.reloadData();
    this.$refs.resourceTree.reload()
  },
  created() {
    this.resourceList = this.$store.getters.resourceInfo
  },
  data(){
    return {
      tableData: [],
      config: {
        selectClass: null,
      },
      rightId: null,
      multipleSelection: [],
      resourceList: null,
      tableConfig: {
        selectMode: "multi",
        columns:[
          { name: "name", label: "规则名称", width:100},
          { name: "status", label: "状态", type:"template", width:80}, 
          { name: "type", label: "告警类型", width:80}, 
          { name: "level", label: "告警等级", type: 'template', width:80},
          { name: "manRecover", label: "人工恢复", type: 'template', width:80},
          { name: "templateName", label: "监控模板", width:120, type:"router", router: {name: "dispatchDetail", params: "templateId"}}, 
          { name: "metricsName", label: "指标", width:120, type: 'template'}, 
          { name: "description", label: "描述", width:150, sortable:false }, 
          { name: "flag", label: "标记", type:"enum", enum: "system_flag", width:80}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:100}],
        operation:{
          width: 150,
          actions: [
            {name: "start", label: "启用", icon: "start", permission: "monitor:indicator:enable", isPermission: false, act: this.enDisableAlarmRule, hide: true, validate:(row, index)=>{
              return row.status == "2";
            }},
            {name: "stop", label: "停用", icon: "stop", permission: "monitor:indicator:enable", isPermission: false, act: this.enDisableAlarmRule, hide: true, validate:(row, index)=>{
              return row.status == "1";
            }},
            {name: "edit", label: "编辑", icon: "account-edit", permission: "monitor:indicator:edit", act: this.alarmRuleEdit},
            {name: "del", label: "删除", icon: "account-del", permission: "monitor:indicator:del", act: this.delAlarmRule}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      page: [],
    }

  },
  methods: {
    enDisableAlarmRule(row) {
      alarmRuleService.enDisableAlarmRule([row.id]).then(res => {
        if(res.status === 200) {
          this.$message({
            message: row.status == 1? '停用成功': '启用成功',
            type: 'success',
            onClose: () => {
              this.$refs.table.reloadData();
            }
          });
        } else {
          this.$message({
            message: (row.status == 1? '停用失败：': '启用失败：') + res.message,
            type: 'error'
          });
        }
      })
    },
    getFirstLeaf(data) {
      this.config.selectClass = data.name
      this.$nextTick(() => {
        this.$refs.resourceTree.setCurrentKey(data.id)
      })
    },
    getResourceMetrics(data) {
      this.config.selectClass = data.name
      this.$refs.table.reloadData();
    },
    getAlarmRuleList(config) {
      if(!config) {
        config = {filters: []}
      }
      config = {...this.config, ...config}
      alarmRuleService.queryAlarmRuleList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goDetail(id) {
      this.$toPage({
        name: 'metricsDetail',
        query: {
          selectClass: this.config.selectClass
        },
        params: {
          id
        }
      })
    },
    getEnableStatusColor(status) {
      if (status == "1") {
        return "green-column"
      } else {
        return "red-column"
      }
    },
    getLevelStatusColor(level) {
      if (level == "提示") {
        return "blue-column"
      } else if (level == "严重") {
        return "yellow-column"
      } else if (level == "正常") {
        return "green-column"
      } else if (level == "紧急") {
        return "red-column"
      }
    },
    addAlarmRule() {
      this.$toPage({
        name: 'alarmRuleAdd',
        query: {
          selectClass: this.config.selectClass
        }
      });
    },
    batchDelAlarmRule() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        alarmRuleService.deleteAlarmRule(this.multipleSelection.join(',')).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success',
              onClose: () => {
                this.$refs.table.reloadData();
              }
            });
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
          }
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })        
        })
      })
    },
    alarmRuleEdit({id}) {
      this.$toPage({
        name: 'metricsEdit',
        query: {
          selectClass: this.config.selectClass
        },
        params: {
          id
        }
      })
    },
    delAlarmRule({id}) {
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        alarmRuleService.deleteAlarmRule(id).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success',
              onClose: () => {
                this.$refs.table.reloadData();
              }
            });
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
          }
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })        
        })
      })
    },

  },
};