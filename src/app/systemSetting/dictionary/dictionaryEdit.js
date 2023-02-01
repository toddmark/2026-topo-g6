import personService from "@/api/systemSetting/person/personService.js";
import accountService from "@/api/systemSetting/account/accountService.js";
import dictionaryService from "@/api/systemSetting/dictionary/dictionaryService.js";

export default {
  name: 'dictionaryEdit',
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
      back:{
        name: '',
        label: '',
        dataType: '',
        //flag: '',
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
      dictionaryNO: null,
      flag_options:["系统","自定义"],
      dataType_options:["boolean","string","number"]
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
        this.form = res.data? res.data: {}
        if(this.form.flag == "0")
          this.form.flag = "系统"
        else
          this.form.flag = "自定义"
        if(!this.form.options) {
          this.form.options = []
        }       
      })
    },
    goback() {
      this.$router.go(-1)
    },
    dictionaryAdd() {
      this.$toPage({
        name: 'dictionaryAdd'
      });
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {        
          this.back.name = this.form.name
          this.back.label = this.form.label
          this.back.dataType = this.form.dataType
          this.back.description = this.form.description
          this.back.options = this.form.options
          dictionaryService.editDictionary(this.back).then(res => {
            //console.log("2出来editDictionary")
            //console.log(res)
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success',
                onClose: () => {
                  // this.$router.go(-1)
                  this.$toPage({name: 'dictionary'}, true)
                }
              });
            }
          })
          dictionaryService.cacheDictionary()
        } else {
          return false;
        }
      });
    },
    createOption() {
      //this.form.options.push({optionType: 2})
      //等于给的id+1
      this.form.options.push({})
      //const temp = this.form.options.length
      //this.form.options.push({id: temp+1})
    },
    delOption(index, row) {
      // if (row.optionType == '1') {
      //   this.$message({
      //     message: '系统标识数据，不能删除',
      //     type: 'warning'
      //   });
      //   return
      // }
      this.form.options.splice(index, 1)
    },
    toTop(index, row) {
      if(index == 0) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(0, 0, row)
    },
    moveUp(index, row) {
      if(index == 0) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(index-1, 0, row)
    },
    moveDown(index, row) {
      if(index == this.form.options.length - 1) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(index+1, 0, row)
    },
    toBottom(index, row) {
      if(index == this.form.options.length - 1) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(this.form.options.length, 0, row)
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