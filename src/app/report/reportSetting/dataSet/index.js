import dataSetService from '@/api/report/reportSetting/dataSetService.js';

export default {
  name: 'dataSet',
  components: {
    
  },
  data(){
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "report_data_set_change"
        },
        columns:[
          { name: "alias", label: "数据集标识", width:100}, 
          { name: "name", label: "数据集名称", width:120, type:"router", router: {name: "dataSetDetail", params: "id"}}, 
          { name: "reportDataSourceName", label: "数据源", width:100, search: false, sortable: false}, 
          { name: "description", label: "描述", width:150, sortable:false}, 
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true},
        ],
        operation:{
          width: 150,
          actions: [
            {name: "edit", label: "编辑", icon: "edit", permission: "report:dataSet:edit",  act: this.dataSetEdit},
            {name: "del", label: "删除", icon: "delete", permission: "report:dataSet:del",  act: this.delDataSet, validate:(row, index)=>{
              return row.flag == "1";
            }}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
      multipleSelection: []
    }

  },
  computed: {
  },
  created() {
  },
  methods: {
    getDataSetList(config) {
      dataSetService.queryDataSetList(config).then(res => {
        if(res.status == 200){
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        }else{
          // this.$message.error(res.message);
          this.$errorTip(res.message)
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
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        dataSetService.delDataSet(this.multipleSelection).then(res => {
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
    delDataSet(row) {
      if (row.flag == '0') {
        this.$message({
          message: '系统标识数据，不能删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => { 
        dataSetService.delDataSet([row.id]).then(res => {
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
  },
};