import dataSetService from '@/api/report/reportSetting/dataSetService.js';

export default {
  name: 'dataSet',
  components: {
    
  },
  data(){
    return {
      tableConfig: {
        selectMode: "multi",
        columns:[
          { name: "alias", label: "数据集标识", width:100}, 
          { name: "name", label: "数据集名称", width:120, type:"router", router: {name: "dataSetDetail", params: "id"}}, 
          { name: "reportDataSourceName", label: "数据源", width:100}, 
          { name: "description", label: "描述", width:150, sortable:false}, 
          { name: "flag", label: "标记", type:"enum", enum: "system_flag", width:80}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:100},
        ],
        operation:{
          width: 150,
          actions: [
            {name: "edit", label: "编辑", icon: "account-edit", permission: "data:set:edit", actionName: "dataSet", act: this.dataSetEdit},
            {name: "del", label: "删除", icon: "account-del", permission: "data:set:del", actionName: "dataSet", act: this.delDataSet, validate:(row, index)=>{
              return row.flag == "1";
            }}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      page: [],
      multipleSelection: []
    }

  },
  computed: {
  },
  created() {
  },
  activated() {
    this.$refs.table.reloadData();
  },
  methods: {
    getDataSetList(config) {
      dataSetService.queryDataSetList(config).then(res => {
        if(res.status == 200){
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        }else{
          this.$message.error(res.message);
        }
      })
    },
    addDataSet() {
      this.$toPage({
        name: 'dataSetAdd'
      });
    },
    dataSetEdit({id}) {
      this.$toPage({
        name: 'dataSetEdit',
        params: {
          id
        }
      })
    },
    dataSetDetail(id) {
      this.$toPage({
        name: 'dataSetDetail',
        params: {
          id
        }
      })
    },
    batchDelDataSet() {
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
        dataSetService.delDataSet(this.multipleSelection).then(res => {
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
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })        
      })
    },
    delDataSet(row) {
      if (row.flag == '0') {
        this.$message({
          message: '系统标识数据，不能删除',
          type: 'warning'
        });
        return
      }
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => { 
        dataSetService.delDataSet([row.id]).then(res => {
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
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })        
      })
    },
  },
};