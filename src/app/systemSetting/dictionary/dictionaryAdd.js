import dictionaryService from "@/api/systemSetting/dictionary/dictionaryService.js";

export default {
  name: 'dictionaryAdd',
  data() {
    return {
      form: {
        name: '',
        label: '',
        dataType: 'string',
        flag: '自定义',
        description: '',
        options: [],
      },
      back: {
        name: null,
        label: null,
        dataType: null,
        description: null,
        options: null
      },
      rules: {
        name: [
          { required: true, message: '请输入字典标识', trigger: 'blur' }
        ],
        options: [
          { required: true, message: '请新增选项', trigger: 'blur'  }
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
      boolean_options: ["true", "false"],

      tableConfig: {
        selectMode: false,
        columns: [{ name: "label", label: "选项名称", width: 100, type: 'input', sortable: false },
        { name: "value", label: "选项值", width: 100, type: 'template', sortable: false },
        { name: "description", label: "描述", width: 100, type: 'input', sortable: false }],
        operation: {
          width: 200,
          actions: [{ name: "delete", label: "删除", icon: "account-del", isPermission: 'false', act: this.delOption },
          {
            name: "moveUp", label: "上移", icon: "dictionary-top", isPermission: 'false', act: this.moveUp, validate: (row, index) => {
              if (index == 0) return false
              else return true
            }
          },
          {
            name: "toTop", label: "置顶", icon: "dictionary-upload", isPermission: 'false', act: this.toTop, validate: (row, index) => {
              if (index == 0) return false
              else return true
            }
          },
          {
            name: "moveDown", label: "下移", icon: "dictionary-bottom", isPermission: 'false', act: this.moveDown, validate: (row, index) => {
              if (index == this.form.options.length - 1) return false
              else return true
            }
          },
          {
            name: "toBottom", label: "置底", icon: "dictionary-download", isPermission: 'false', act: this.toBottom, validate: (row, index) => {
              if (index == this.form.options.length - 1) return false
              else return true
            }
          }]
        },
        sort: {},
        stripe: false
      },
    }
  },
  created() {
  },


  methods: {
    goback() {
      this.$router.go(-1)
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          // if (this.form.name == '') {
          //   this.$message({
          //     message: '字典标识漏填',
          //     type: 'warning',
          //   });
          //   return false;
          // }
          //字典标识重复是由后端判断的对吗？
          var numReg = /^[a-zA-Z_]+$/
          var numRe = new RegExp(numReg)
          if (this.form.name != '' && !numRe.test(this.form.name)) {
            this.$message({
              message: '标识必须为全英文或下划线',
              type: 'warning',
            })
            return false
          }

          if (this.form.options.length == 0) {
            this.$message({
              message: '请填写至少一个选项',
              type: 'warning',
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
              this.$message({
                message: '有选项值或选项名称漏填',
                type: 'warning',
              })
              return false
              //if(this.form.dataType == "boolean" && this.form.options.value.toLowerCase() != "true")
            }



            var numReg = /^[0-9]+$/
            var numRe = new RegExp(numReg)
            if (this.form.dataType == "number" && !numRe.test(val.value)) {
              this.$message({
                message: '数据类型为number时,选项值需要为number',
                type: 'warning',
              });
              return false;
            }
            if (this.form.dataType == "boolean" && val.value != "true" && val.value != "false") {
              this.$message({
                message: '数据类型为boolean时,选项值需要为boolean',
                type: 'warning',
              });
              return false;
            }

            if (val.description == null)
              val.description = ''
          }

          let new_optionValue = Array.from(new Set(optionValue))
          let new_optionLabel = Array.from(new Set(optionLabel))
          if (new_optionValue.length != this.form.options.length
            || new_optionLabel.length != this.form.options.length) {
            this.$message({
              message: '有选项值或选项名称重复',
              type: 'warning',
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
          dictionaryService.addDictionary(this.back).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success',
                onClose: () => {
                  // this.$router.go(-1)
                  this.$toPage({ name: 'dictionary' }, true)
                }
              });
            } else {
              this.$message.error(res.message);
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
      //this.form.options.push({id: this.id})
      this.form.options.push({})
      //this.id = this.id+1
    },
    delOption(row, index) {
      // if (row.optionType == '1') {
      //   this.$message({
      //     message: '系统标识数据，不能删除',
      //     type: 'warning'
      //   });
      //   return
      // }
      this.form.options.splice(index, 1)
    },
    toTop(row, index) {
      if (index == 0) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(0, 0, row)
    },
    moveUp(row, index) {
      if (index == 0) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(index - 1, 0, row)
    },
    moveDown(row, index) {
      if (index == this.form.options.length - 1) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(index + 1, 0, row)
    },
    toBottom(row, index) {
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