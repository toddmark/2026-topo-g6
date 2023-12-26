import metricsService from '@/api/monitor/metricsService.js';
import ResourceTree from '@/app/components/resource/tree';

export default {
  name: 'metrics',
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
        selectClass: null,
      },
      rightId: null,
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "monitor_indicator"
        },
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'label') {
            return { color: "#18AFFF"}
          }
        },
        columns:[
          { name: "name", label: "指标标识", width:100},
          { name: "label", label: "指标名称", width:120, type:"template" }, 
          { name: "type", label: "指标分类", type:"enum", enum: "monitor_indicator_type", width:80}, 
          { name: "resourceClass", label: "来源", type: 'meta', search: false, width:80}, 
          // { name: "description", label: "描述", width:150, sortable:false }, 
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}],
        operation:{
          width: 80,
          actions: [
            {name: "edit", label: "编辑", icon: "edit", permission: "monitor:indicator:edit", act: this.metricsEdit, hide: true, validate:(row, index)=>{
              return row.resourceClass ===this.config.selectClass;
            }},
            {name: "inherit", label: "继承", icon: "inherit", permission: "monitor:indicator:edit", act: this.metricsInherit, hide: true, validate:(row, index)=>{
              return row.resourceClass !== this.config.selectClass;
            }},
            {name: "del", label: "删除", icon: "delete", permission: "monitor:indicator:del", act: this.delMetrics, hide: true, validate:(row, index)=>{
              return row.resourceClass ===this.config.selectClass && row.flag == "1";
            }}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
    }

  },
  methods: {
    getFirstLeaf(data) {
      this.config.selectClass = data.name
      this.rightId = data.id
      this.$nextTick(() => {
        this.$refs.resourceTree.setCurrentKey(data.id)
      })
    },
    getResourceMetrics(data) {
      this.config.selectClass = data.name
      this.tableConfig.pageNum = 1
      this.rightId = data.id
      this.$nextTick(() => {
        this.$refs.resourceTree.setCurrentKey(data.id)
      })
      this.$refs.table.reloadData();
    },
    getMetricsList(config) {
      if(!config) {
        config = {filters: []}
      }
      config = {...this.config, ...config}
      metricsService.queryMetricsList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goDetail(id) {
      this.$toPage({
        name: 'metricsDetail',
        params: {
          selectClass: this.config.selectClass,
          id
        }
      })
    },
    addMetrics() {
      this.$toPage({
        name: 'metricsAdd',
        params: {
          selectClass: this.config.selectClass
        }
      });
    },
    batchDelMetrics() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      selection = selection.filter(sel => sel.resourceClass === this.config.selectClass)
      if(selection.length === 0) {
        this.$message({
          message: '没有来源于自身的指标，不能进行删除',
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
        metricsService.deleteMetrics(this.multipleSelection.join(',')).then(res => {
          if(res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip('删除失败:'+res.message);
          }
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })        
        })
      })
    },
    metricsEdit({id}) {
      this.$toPage({
        name: 'metricsEdit',
        params: {
          selectClass: this.config.selectClass,
          id
        }
      })
    },
    metricsInherit({id}) {
      metricsService.inheritMetrics(id, this.config.selectClass).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '继承成功',
            type: 'success'
          });
          this.$refs.table.reloadData();
        } else {
          // this.$message({
          //   message: '继承失败:'+res.message,
          //   type: 'error'
          // });
          this.$errorTip('继承失败:'+res.message);
        }
      })
    },
    delMetrics({id}) {
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        metricsService.deleteMetrics(id).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip('删除失败:'+res.message);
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