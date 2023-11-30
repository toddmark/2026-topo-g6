import alarmRuleService from '@/api/monitor/alarmRuleService.js';
import ResourceTree from '@/app/components/resource/tree';

export default {
  name: 'alarmRule',
  components: {
    ResourceTree
  },
  computed: {
  },
  created() {
  },
  data(){
    return {
      tableData: [],
      config: {
        resourceClass: null,
      },
      rightId: null,
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "monitor_detector"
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
          } else if(column.property == 'indicator') {
            return { color: "#18AFFF"}
          }
        },
        columns:[
          { name: "label", label: "规则名称", width:120, type:"router", router: {name: "alarmRuleDetail", params: "id"}},
          { name: "type", label: "告警类型", type:"enum", enum: "monitor_detector_type", width:80}, 
          { name: "level", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:100 , widthFixed: true},
          { name: "manualRecover", label: "人工恢复", type: 'template', dataType: Boolean, width:80},
          { name: "indicator", label: "指标", width:120, type:"template", search: false }, 
          { name: "description", label: "描述", width:150, sortable:false }, 
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}],
        operation:{
          width: 100,
          actions: [
            {name: "edit", label: "编辑", icon: "edit", act: this.alarmRuleEdit},
            {name: "del", label: "删除", icon: "delete", act: this.delAlarmRule}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
    }

  },
  methods: {
    getFirstLeaf(data) {
      this.config.resourceClass = data.name
      this.$nextTick(() => {
        this.$refs.resourceTree.setCurrentKey(data.id)
      })
    },
    getResourceMetrics(data) {
      this.config.resourceClass = data.name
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
        name: 'alarmRuleDetail',
        query: {
          resourceClass: this.config.resourceClass
        },
        params: {
          id
        }
      })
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
    addAlarmRule() {
      this.$toPage({
        name: 'alarmRuleAdd',
        params: {
          resourceClass: this.config.resourceClass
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
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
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
        name: 'alarmRuleEdit',
        query: {
          resourceClass: this.config.resourceClass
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
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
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
    getResourceTreeData() {
      this.$refs.resourceTree.reload()
    }
  },
};