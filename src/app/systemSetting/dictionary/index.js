import dictionaryService from '@/api/systemSetting/dictionary/dictionaryService.js';

export default {
  name: 'dictionary',
    components: {
    },
    computed: {
    },
    activated(){
    },
    created() {
    },
    data(){
      return {
        tableConfig: {
          selectMode: "multi",
          columns:[{ name: "name", label: "字典标识", width:100},
            { name: "label", label: "字典名称", width:100, type:"router", router: {name: "dictionaryDetail", params: "name"}}, 
            { name: "dataType", label: "数据类型", width:100}, 
            { name: "description", label: "描述", width:100 , sortable:false}, 
            { name: "flag", label: "标记", type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}], width:100}, 
            { name: "updatedTime", label: "更新时间", type: Date, width:100}],
          operation:{
            actions: [{name:"edit", label: "编辑", icon: "account-edit", act: this.goEdit}
            , {name:"delete", label: "删除", icon: "account-del", act: this.delDictionary, validate:(row, index)=>{
              return row.flag == "1";
            }}]
          },
          sort: { column: 'updatedTime',order: 'desc'},
          stripe: false
        },
        page: [],
        multipleSelection: []
      }

    },
    methods: {
      loadPage(config){
        dictionaryService.page(config).then(res => {
          if(res.status == 200){
            this.page = res.data.list;
            this.tableConfig.total = res.data.total;
          }else{
            this.$message.error(res.message);
          }
        })
      },
      goAdd() {
        this.$toPage({
          name: 'dictionaryAdd'
        });
      },
      batchDelDictionary() {
        // if(this.multipleSelection.length == 0) {
        //   this.$message({
        //     message: '请至少选择一条记录，再批量删除',
        //     type: 'warning'
        //   });
        //   return
        // }
        let selection = this.$refs.table.getSelection();
        let names = "";
        if(selection != null && selection.length > 0){
          for(let o of selection){
            if(names == ""){
              names = o.name;
            }else{
              names = names + "," + o.name;
            }
          }
        }else{
          this.$message.error("请至少选择一条记录");
        }
        dictionaryService.deleteDictionarys(names).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success'
            });
            this.$refs.table.reloadData();
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
          }
        })
        this.$refreshPage()
      },
      goEdit(row, rowIndex) {
        this.$toPage({
          name: 'dictionaryEdit',
          params: { name: row.name
          }
        })
      },
      delDictionary(row) {
        if (row.flag == '0') {
          this.$message({
            message: '系统标识数据，不能删除',
            type: 'warning'
          });
          return
        }
        dictionaryService.deleteDictionarys(row.name).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success'
            });
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
          }
        })
        this.$refreshPage()
      },
      handleSelectionChange(val) {
        this.multipleSelection = val.map(item => item.name);
      },
    },
  };