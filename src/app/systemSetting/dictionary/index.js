import dictionaryService from '@/api/systemSetting/dictionary/dictionaryService.js';

export default {
  name: 'dictionary',
    components: {
      
    },
    computed: {
    },
    activated(){
      this.init()
    },
    created() {
      this.init();
    },
    data(){
      return {
        tableData: [],
        form: {
          label: '',
          currentPage: 1,
          pageSize: 10
        },
        rightId: null,
        // 默认显示第几页
        currentPage: 1,
        // 总条数，根据接口获取数据长度(注意：这里不能为空)
        totalCount: 1,
        // 个数选择器（可修改）
        pageSizes: [10, 20, 30, 40],
        // 默认每页显示的条数（可修改）
        pageSize: 10,
        multipleSelection: []
      }

    },
    methods: {
      init() {
        this.getDictionaryList()
      },
      keywordsSearch() {
        this.form.currentPage = 1
        this.getDictionaryList()
      },
      getDictionaryList() {
        dictionaryService.queryDictionaryList(this.form).then(res => {
          //console.log("2出去queryDictionaryList")
          //console.log(res)
          this.tableData = res.data.list
          this.totalCount = res.data.total
        })
      },
      addDictionarys() {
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
          //console.log("2出来deleteDictionarys")
          //console.log(res)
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
      //设置表头的颜色
      headerrowClass({ rowIndex, columnIndex }) {
        if (rowIndex === 0)
          return { background: "#414654", height: "48px",borderColor:'black'};
      },
      // 分页
      // 每页显示的条数
      handleSizeChange(val) {
        // 改变每页显示的条数
        this.pageSize = val;
        // 注意：在改变每页显示的条数时，要将页码显示到第一页
        this.currentPage = 1;
        this.form.currentPage = this.currentPage
        this.form.pageSize = this.pageSize
        this.getDictionaryList()
      },
      // 显示第几页
      handleCurrentChange(val) {
        // 改变默认的页数
        this.currentPage = val;
        this.form.currentPage = this.currentPage
        this.getDictionaryList()
      },
      getRowKeys(row){
        return row["name"]
      },
      handleSelectionChange(val) {
        this.multipleSelection = val.map(item => item.name);
      },
    },
  };