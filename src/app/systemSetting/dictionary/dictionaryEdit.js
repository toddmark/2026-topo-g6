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
        options: [],
      },
      back: {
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
        ]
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
      flag_options: ["系统", "自定义"],
      dataType_options: ["boolean", "string", "number"],
      boolean_options: ["true", "false"]
    }
  },
  created() {
    this.name = this.$route.params.name
    this.getData()
  },


  methods: {
    getData() {
      dictionaryService.getDictionaryInfo(this.name).then(res => {
        this.form = res.data ? res.data : {}
        if (this.form.flag == "0")
          this.form.flag = "系统"
        if (this.form.flag == "1")
          this.form.flag = "自定义"
        if (!this.form.options) {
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

          if (this.form.options.length == 0) {
            this.$alert('请填写至少一个选项', '请填写至少一个选项', {
              confirmButtonText: '确定',
              callback: action => {
                this.$message({
                  type: 'info',
                  message: `action: ${action}`
                });
              }
            });
            return false;
          }
          //console.log("进入save")
          //console.log(this.form.options)
          let optionValue = []
          let optionLabel = []
          for (let val of this.form.options.values()) {
            optionValue.push(val.value)
            optionLabel.push(val.label)
            if (val.label == null || val.value == null || val.label == '' || val.value == '') {
              this.$alert('有选项值或选项名称漏填', '有选项值或选项名称漏填', {
                confirmButtonText: '确定',
                callback: action => {
                  this.$message({
                    type: 'info',
                    message: `action: ${action}`
                  });
                }
              });
              return false;
              //if(this.form.dataType == "boolean" && this.form.options.value.toLowerCase() != "true")
            }



            var numReg = /^[0-9]+$/
            var numRe = new RegExp(numReg)
            if (this.form.dataType == "number" && !numRe.test(val.value)) {
              this.$alert('数据类型为number时,选项值需要为number', '选项值需要为number', {
                confirmButtonText: '确定',
                callback: action => {
                  this.$message({
                    type: 'info',
                    message: `action: ${action}`
                  });
                }
              });
              return false;
            }
            if (this.form.dataType == "boolean" && val.value !="true" && val.value !="false") {
              this.$alert('数据类型为boolean时,选项值需要为boolean', '选项值需要为boolean', {
                confirmButtonText: '确定',
                callback: action => {
                  this.$message({
                    type: 'info',
                    message: `action: ${action}`
                  });
                }
              });
              return false;
            }

            if(val.description == null)
              val.description =''
          }

          let new_optionValue = Array.from(new Set(optionValue))
          let new_optionLabel = Array.from(new Set(optionLabel))
          if (new_optionValue.length != this.form.options.length
            || new_optionLabel.length != this.form.options.length) {
            this.$alert('有选项值或选项名称重复', '有选项值或选项名称重复', {
              confirmButtonText: '确定',
              callback: action => {
                this.$message({
                  type: 'info',
                  message: `action: ${action}`
                });
              }
            });
            return false;
          }


          if (this.form.label == '')
            this.form.label = this.form.name

            this.back.name = this.form.name
            this.back.label = this.form.label
            this.back.dataType = this.form.dataType
            this.back.description = this.form.description
            this.back.options = this.form.options

            console.log(this.back.options)
          dictionaryService.editDictionary(this.back).then(res => {
            //console.log("2出来editDictionary")
            //console.log(res)
            if (res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success',
                onClose: () => {
                  // this.$router.go(-1)
                  this.$toPage({ name: 'dictionary' }, true)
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
      if (index == 0) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(0, 0, row)
    },
    moveUp(index, row) {
      if (index == 0) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(index - 1, 0, row)
    },
    moveDown(index, row) {
      if (index == this.form.options.length - 1) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(index + 1, 0, row)
    },
    toBottom(index, row) {
      if (index == this.form.options.length - 1) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(this.form.options.length, 0, row)
    },
    getRowKeys(row) {
      return row["name"]
    },
    headerrowClass({ rowIndex }) {
      if (rowIndex === 0)
        return { background: "#414654", height: "48px", borderColor: 'black' };
    },
  },
};