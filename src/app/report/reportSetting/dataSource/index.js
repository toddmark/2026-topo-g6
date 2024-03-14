import dataSourceService from '@/api/report/reportSetting/dataSourceService.js';

export default {
  name: 'dataSource',
  components: {
  },
  computed: {
  },
  data(){
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "report_data_source_change"
        },
        columns:[
          { name: "name", label: "数据源名称", width:120, type:"router", router: {name: "dataSourceDetail", params: "id"}}, 
          { name: "dsType", label: "数据源类型", type:"enum", enum: "report_ds_type", width:80}, 
          { name: "description", label: "描述", width:150, sortable:false}, 
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true},
        ],
        operation:{
          width: 150,
          actions: [
            {name: "edit", label: "编辑", icon: "edit",  permission: "report:dataSource:edit", act: this.dataSourceEdit},
            {name: "del", label: "删除", icon: "delete", permission: "report:dataSource:del", act: this.delDataSource, validate:(row, index)=>{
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
  created() {
  },
  methods: {
    getDataSourceList(config) {
      dataSourceService.queryDataSourceList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    addDataSource() {
      this.$toPage({
        name: 'dataSourceAdd'
      });
    },
    dataSourceEdit({id}) {
      this.$toPage({
        name: 'dataSourceEdit',
        params: {
          id
        }
      })
    },
    dataSourceDetail(id) {
      this.$toPage({
        name: 'dataSourceDetail',
        params: {
          id
        }
      })
    },
    batchDelDataSource() {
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
        dataSourceService.delDataSource(this.multipleSelection).then(res => {
          if(res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            // this.$refs.table.reloadData();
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
    delDataSource(row) {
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
        dataSourceService.delDataSource([row.id]).then(res => {
          if(res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            // this.$refs.table.reloadData();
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