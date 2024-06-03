import componentTypeService from '@/api/cmdb/componentTypeService.js';

export default {
  name: 'componentType',
  components: {
  },
  computed: {
  },
  data(){
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "meta_class_component"
        },
        columns:[
          { name: "name", label: "标识", width:120, type:"router", router: {name: "componentTypeDetail", params: "name"}}, 
          { name: "label", label: "名称", width:120}, 
          { name: "description", label: "描述", width:150, sortable:false}, 
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true},
        ],
        operation:{
          width: 150,
          actions: [
            {name: "edit", label: "编辑", icon: "edit", permission: "resource:componentType:edit", act: this.componentTypeEdit, hide: true, validate:(row, index)=>{
              return row.name !== 'Component';
            }},
            {name: "del", label: "删除", icon: "delete", permission: "resource:componentType:del", act: this.delComponentType, hide: true, validate:(row, index)=>{
              return row.flag == "1" && row.name !== 'Component';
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
    queryComponentTypeList(config) {
      componentTypeService.queryComponentTypeList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    addComponentType() {
      this.$toPage({
        name: 'componentTypeAdd',
      });
    },
    componentTypeEdit({name}) {
      this.$toPage({
        name: 'componentTypeEdit',
        params: {
          name
        }
      })
    },
    delComponentType(row) {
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
        componentTypeService.delComponentType(row.name).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip('删除失败:'+res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })        
      })
    },
    batchDelComponentType() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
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
        this.multipleSelection = selection.map(item => item.name);
        componentTypeService.delComponentType(this.multipleSelection.join(',')).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip('删除失败:' + res.message);
          }
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      })
    }
  },
};