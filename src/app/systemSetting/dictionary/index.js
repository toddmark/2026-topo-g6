import dictionaryService from '@/api/systemSetting/dictionary/dictionaryService.js';

export default {
  name: 'dictionary',
    components: {
    },
    computed: {
    },
    activated(){
      this.loadPage();
    },
    created() {
    },
    data(){
      return {
        tableConfig: {
          selectMode: "multi",
          columns:[{ name: "name", label: "字典标识", width:200},
            { name: "label", label: "字典名称", width:200}, 
            { name: "dataType", label: "数据类型", width:100, widthFixed: true}, 
            { name: "description", label: "描述", width:300}, 
            { name: "flag", label: "标记", type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}], width:80, widthFixed: true}, 
            { name: "updatedTime", label: "更新时间", type: Date, width:160, widthFixed: true}],
          operation:{
            actions: [{name:"edit", label: "编辑", act:(row, index)=>{
              debugger;
            }}, {name:"delete", label: "删除", icon: "account-deltrans"}]
          }
        },
        page: [],
        form: {
          label: '',
          currentPage: 1,
          pageSize: 10
        },
        multipleSelection: []
      }

    },
    methods: {
      loadPage(){
        this.getDictionaryList()
      },
      getDictionaryList() {
        dictionaryService.queryDictionaryList(this.tableConfig).then(res => {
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
        if(this.multipleSelection.length == 0) {
          this.$message({
            message: '请至少选择一条记录，再批量删除',
            type: 'warning'
          });
          return
        }
        dictionaryService.deleteDictionarys(this.multipleSelection.join()).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success'
            });
            this.form.currentPage = 1
            this.currentPage = 1
            this.getDictionaryList()
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
          }
        })
        this.$refreshPage()
      },
      goDetail(name) {
        this.$toPage({
          name: 'dictionaryDetail',
          params: {
            name
          }
        })
      },
      //是本地的格式
      dictionaryEdit(name) {
        this.$toPage({
          name: 'dictionaryEdit',
          params: {
            name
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
          //console.log("2出来deleteDictionarys")
          //console.log(res)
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