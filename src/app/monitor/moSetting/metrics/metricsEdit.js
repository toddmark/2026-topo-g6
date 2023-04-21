import CasCader from '@/app/components/cascader'
import programService from "@/api/monitor/moSetting/program/programService";
import metricsService from '@/api/monitor/moSetting/metrics/metricsService.js';

export default {
  name: 'metricsEdit',
  components: {
    CasCader
  },
  data() {
    return {
      root: "",
      form: {
        id: '',
        name: '',
        label: '',
        flag: '1',
        resourceClass: '',
        type: '',
        programDataId: null,
        programData: null,
        description: '',
        items: [],
      },
      rules: {
        name: [
          { required: true, message: '请输入字典标识', trigger: 'blur' }
        ],
        items: [
          { required: true, message: '请输入指标项', trigger: 'blur'  }
        ]
      },
      activeNames: ['1', '2'],

      tableConfig: {
        selectMode: false,
        columns: [
          { name: "name", label: "指标项标识", width: 100, type: 'input', isRequired: true, sortable: false },
          { name: "label", label: "指标项名称", width: 100, type: 'input', sortable: false },
          { name: "dataType", label: "数据类型", width: 100, type: 'template', isRequired: true, sortable: false },
          { name: "isCounter", label: "计算类型", width: 100, type: 'template', isRequired: true, sortable: false },
          { name: "unit", label: "单位", width: 100, type: 'input', sortable: false },
          { name: "isConfig", label: "配置项", width: 70, type: 'template', sortable: false },
          { name: "isPerformance", label: "性能项", width: 70, type: 'template', sortable: false },
          { name: "description", label: "描述", width: 100, type: 'input', sortable: false }
        ],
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
              if (index == this.form.items.length - 1) return false
              else return true
            }
          },
          {
            name: "toBottom", label: "置底", icon: "dictionary-download", isPermission: 'false', act: this.toBottom, validate: (row, index) => {
              if (index == this.form.items.length - 1) return false
              else return true
            }
          }]
        },
        sort: {},
        stripe: false
      },
      tableConfigCollection: {
        selectMode: false,
        columns: [
          { name: "name", label: "指标项标识", width: 100, type: 'input', isRequired: true, sortable: false },
          { name: "label", label: "指标项名称", width: 100, type: 'input', sortable: false },
          { name: "isKey", label: "唯一", width: 70, type: 'template', sortable: false },
          { name: "dataType", label: "数据类型", width: 100, type: 'template', isRequired: true, sortable: false },
          { name: "isCounter", label: "计算类型", width: 100, type: 'template', isRequired: true, sortable: false },
          { name: "unit", label: "单位", width: 100, type: 'input', sortable: false },
          { name: "isConfig", label: "配置项", width: 70, type: 'template', sortable: false },
          { name: "isPerformance", label: "性能项", width: 70, type: 'template', sortable: false },
          { name: "description", label: "描述", width: 100, type: 'input', sortable: false }
        ],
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
              if (index == this.form.items.length - 1) return false
              else return true
            }
          },
          {
            name: "toBottom", label: "置底", icon: "dictionary-download", isPermission: 'false', act: this.toBottom, validate: (row, index) => {
              if (index == this.form.items.length - 1) return false
              else return true
            }
          }]
        },
        sort: {},
        stripe: false
      },
      is_counter_options: [{
        label: '直接获取',
        value: false
      }, {
        label: '运算',
        value: true
      }],
      dialogProgramVisible: false,
      programTableConfig: {
        selectMode: "single",
        columns: [
          { name: "name", label: "程序标识", width: 100 },
          { name: "label", label: "程序名称", width: 120, type: "router", router: { name: "programDetail", params: "id" } },
          { name: "type", label: "语言", width: 100 },
          { name: "description", label: "描述", width: 150, sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80 },
          { name: "updatedTime", label: "更新时间", type: Date, width: 100 },
        ],
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      programPage: [],
    }
  },
  created() {
    this.form.resourceClass = this.$route.query.selectClass
    this.form.id = this.$route.params.id
    this.getById()
  },

  methods: {
    getById() {
      metricsService.getMetrics(this.form.id).then(res => {
        if(res.status == 200) {
          this.form = res.data
        } else {
          this.$message.error(res.message);
        }
      })
    },
    getProgramList(config) {
      programService.queryProgram(config).then(res => {
        if (res.status == 200) {
          this.programPage = res.data.rows;
          this.programTableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
    metricsAdd() {
      this.$toPage({
        name: 'metricsAdd',
        query: {
          selectClass: this.form.resourceClass
        }
      });
    },
    closeProgram() {
      this.form.programDataId = null
      this.form.programData = null
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          var numReg = /^[a-zA-Z_]+$/
          var numRe = new RegExp(numReg)
          if (this.form.name != '' && !numRe.test(this.form.name)) {
            this.$message({
              message: '标识必须为全英文或下划线',
              type: 'warning',
            })
            return false
          }

          if (this.form.items.length == 0) {
            this.$message({
              message: '请填写至少一个选项',
              type: 'warning',
            });
            return false;
          }
          let optionName = []
          // let optionLabel = []
          for (let val of this.form.items.values()) {
            optionName.push(val.name)
            // optionLabel.push(val.label)
            if (val.name == null || val.name == '') {
              this.$message({
                message: '有指标项标识漏填',
                type: 'warning',
              })
              return false
            }
            if(val.dataType == null || val.dataType == '') {
              this.$message({
                message: '有数据类型漏选',
                type: 'warning',
              })
              return false
            }
            if(val.isCounter == null) {
              this.$message({
                message: '有计算类型漏选',
                type: 'warning',
              })
              return false
            }
            if(val.isConfig == null && val.isPerformance == null) {
              this.$message({
                message: '配置项和性能项至少要配置一项',
                type: 'warning',
              })
              return false
            }
            if(val.label == null || val.label == '') {
              val.label = val.name
            }
          }

          let new_optionName = Array.from(new Set(optionName))
          // let new_optionLabel = Array.from(new Set(optionLabel))
          if (new_optionName.length != this.form.items.length) {
            this.$message({
              message: '有指标项标识重复',
              type: 'warning',
            });
            return false;
          }


          if (this.form.label == '')
            this.form.label = this.form.name

          metricsService.editMetrics(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              this.$toPage({ name: 'metrics' }, true)
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          return false;
        }
      });
    },
    createItems() {
      this.form.items.push({
        name: '',
        label: '',
        isKey: this.form.type == 'struct'? false: undefined,
        dataType: 'string',
        isCounter: false,
        unit: '',
        isConfig: null,
        isPerformance: null,
        description: ''
      })
    },
    delOption(row, index) {
      // if (row.optionType == '1') {
      //   this.$message({
      //     message: '系统标识数据，不能删除',
      //     type: 'warning'
      //   });
      //   return
      // }
      this.form.items.splice(index, 1)
    },
    confirmProgram () {
      const selectedProgram = this.$refs.table.getSelection()
      if (selectedProgram == null) {
        this.$message({
          message: '请选择程序',
          type: 'warning'
        });
        return
      }
      this.form.programData = {}
      this.form.programData.id = selectedProgram.id
      this.form.programData.label = selectedProgram.label
      this.form.programDataId = selectedProgram.id
      this.dialogProgramVisible = false
    },
    toTop(row, index) {
      if (index == 0) {
        return
      }
      this.form.items.splice(index, 1)
      this.form.items.splice(0, 0, row)
    },
    moveUp(row, index) {
      if (index == 0) {
        return
      }
      this.form.items.splice(index, 1)
      this.form.items.splice(index - 1, 0, row)
    },
    moveDown(row, index) {
      if (index == this.form.items.length - 1) {
        return
      }
      this.form.items.splice(index, 1)
      this.form.items.splice(index + 1, 0, row)
    },
    toBottom(row, index) {
      if (index == this.form.items.length - 1) {
        return
      }
      this.form.items.splice(index, 1)
      this.form.items.splice(this.form.items.length, 0, row)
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