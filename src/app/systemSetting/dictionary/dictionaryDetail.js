import dictionaryService from "@/api/systemSetting/dictionary/dictionaryService.js";

export default {
  name: 'dictionaryDetail',
  data() {
    return {
      name: null,
      form: {
        name: '',
        label: '',
        dataType: '',
        flag: '',
        description: '',
        //updatedTime: '',
        options: [],
      },
      rules: {
        name: [
          { required: true, message: '请输入字典标识', trigger: 'blur' }
        ],
      },
      activeNames: ['1', '2'],
      // dictionaryTableData: [],
      dictionaryTotalCount: 0,
      // 默认显示第几页
      dictionaryCurrentPage: 1,
      // 个数选择器（可修改）
      dictionaryPageSizes: [10, 20, 30, 40],
      // 默认每页显示的条数（可修改）
      dictionaryPageSize: 10,
      dictionaryNO: null
    }
  },
  created() {
    this.name = this.$route.params.name
    this.getData()
  },
  //路由跳转的钩子函数！！！！！！！！！
  activated(){
  },

  methods: {
    getData() {
      dictionaryService.getDictionaryInfo(this.name).then(res => {
        //console.log("2出去getDictionaryInfo")
        //console.log(res)
        this.form = res.data? res.data: {}
        if(!this.form.options) {
          this.form.options = []
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
    goEdit() {
      this.$toPage({
        name: 'dictionaryEdit',
        params: {
          name: this.name
        }
      })
    },
    getRowKeys(row){
      return row["name"]
    },
    headerrowClass({ rowIndex}) {
      if (rowIndex === 0)
        return { background: "#414654", height: "48px",borderColor:'black'};
    },
  },
};