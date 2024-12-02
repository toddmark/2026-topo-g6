import dictionaryService from "@/api/systemSetting/dictionary/dictionaryService.js";
import {debounce} from "lodash";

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
        name: null,
        label: null,
        dataType: null,
        description: null,
        options: null
      },
      rules: {
        name: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        options: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ]
      },
      dictionaryTotalCount: 0,
      dictionaryCurrentPage: 1,
      dictionaryPageSizes: [10, 20, 30, 40],
      dictionaryPageSize: 10,
      dictionaryNO: null,
      dataType_options: [{value: "boolean", label: "布尔"}, {value: "string", label: "字符串"}, {
        value: "number",
        label: "数字"
      }],
      boolean_options: ["true", "false"],

      tableConfig: {
        selectMode: false,
        columns: [{name: "label", label: "选项名称", width: 100, type: 'input', maxlength: 200, sortable: false},
          {name: "value", label: "选项值", width: 100, type: 'template', sortable: false},
          {name: "description", label: "描述", width: 100, type: 'input', maxlength: 255, sortable: false},
          {name: "flag", type: "enum", label: "标记", width: 100, sortable: false, enum: "system_flag"}],
        operation: {
          width: 200,
          actions: [
            {
              name: "delete", label: "删除", icon: "delete", act: this.delOption, validate: (row, index) => {
                return row.flag == "1";
              }
            },
            {
              name: "moveUp",
              label: "上移",
              icon: "dictionary-top",
              immediate: true,
              act: this.moveUp,
              validate: (row, index) => {
                if (index == 0) return false
                else return true
              }
            },
            {
              name: "toTop",
              label: "置顶",
              icon: "dictionary-upload",
              immediate: true,
              act: this.toTop,
              validate: (row, index) => {
                if (index == 0) return false
                else return true
              }
            },
            {
              name: "moveDown",
              label: "下移",
              icon: "dictionary-bottom",
              immediate: true,
              act: this.moveDown,
              validate: (row, index) => {
                if (index == this.form.options.length - 1) return false
                else return true
              }
            },
            {
              name: "toBottom",
              label: "置底",
              icon: "dictionary-download",
              immediate: true,
              act: this.toBottom,
              validate: (row, index) => {
                if (index == this.form.options.length - 1) return false
                else return true
              }
            }
          ]
        },
        sort: {},
      },
      tableLoaded: true,
    }
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        const {path} = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.name = this.$route.params.name
    this.getData().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form'])
      })
    })
  },

  methods: {
    getData() {
      return dictionaryService.getDictionaryInfo(this.name).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          if (!this.form.options) {
            this.form.options = []
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      if (this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({
            to: {
              name: "dictionary",
            },
            close: true,
          });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({
          to: {
            name: "dictionary",
          },
          close: true,
        });
      }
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
            this.$message({
              message: '请填写至少一个选项',
              type: 'warning',
            });
            return false;
          }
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
            }

            var numReg = /^-?[0-9]+$/
            var numRe = new RegExp(numReg)
            if (this.form.dataType == "number" && !numRe.test(val.value)) {
              this.$message({
                message: '选项值必须是数字',
                type: 'warning',
              });
              return false;
            }
            if (this.form.dataType == "boolean" && val.value != "true" && val.value != "false") {
              this.$message({
                message: '选项值只能是true或false',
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

          dictionaryService.editDictionary(this.back).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              // this.$toPage({ name: 'dictionary' }, true)
              this.getData().then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              });
            } else
              // this.$message.error(res.message)
              this.$errorTip(res.message)
          })
        } else {
          return false;
        }
      });
    },
    createOption() {
      this.form.options.push({ flag: "1" })
    },
    delOption(row, index) {
      this.form.options.splice(index, 1)
      this.refreshTable();
    },
    toTop(row, index) {
      if (index == 0) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(0, 0, row)
      this.refreshTable();
    },
    moveUp(row, index) {
      if (index == 0) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(index - 1, 0, row)
      this.refreshTable();
    },
    moveDown(row, index) {
      if (index == this.form.options.length - 1) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(index + 1, 0, row)
      this.refreshTable();
    },
    toBottom(row, index) {
      if (index == this.form.options.length - 1) {
        return
      }
      this.form.options.splice(index, 1)
      this.form.options.splice(this.form.options.length, 0, row)
      this.refreshTable();
    },
    refreshTable() {
      this.tableLoaded = false;
      this.$nextTick(() => {
        this.tableLoaded = true;
      });
    },
    getRowKeys(row) {
      return row["name"]
    },
    headerrowClass({rowIndex}) {
      if (rowIndex === 0)
        return {background: "#414654", height: "48px", borderColor: 'black'};
    },
  },
};
