import CasCader from '@/app/components/cascader'
import programService from "@/api/monitor/moSetting/program/programService";
import metricsService from '@/api/monitor/moSetting/metrics/metricsService.js';

export default {
  name: 'alarmRuleAdd',
  components: {
    CasCader
  },
  data() {
    return {
      root: "",
      form: {
        name: '',
        label: '',
        flag: '1',
        resourceClass: '',
        type: 'struct',
        programDataId: null,
        programData: null,
        description: '',
        items: [],
        metricsDataId: null,
        metricsData: null,

      },
      rules: {
        name: [
          { required: true, message: '请输入字典标识', trigger: 'blur' }
        ],
        items: [
          { required: true, message: '请输入指标项', trigger: 'blur'  }
        ]
      },
      resourceList: null,
      activeNames: ['1', '2', '3'],
      aliasMap: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
      tableConfig: {
        selectMode: false,
        columns: [
          { name: "alias", label: "参数", width: 100, type: 'text', sortable: false },
          { name: "label", label: "指标项名称", width: 100, type: 'input', sortable: false },
          { name: "comparison", label: "比较符", width: 100, type: 'template', sortable: false },
          { name: "threshold", label: "阈值", width: 100, type: 'input', sortable: false }
        ],
        operation: {
          width: 200,
          actions: [{ name: "delete", label: "删除", icon: "account-del", isPermission: 'false', act: this.delOption }]
        },
        sort: {},
        stripe: false
      },
      data_type_options: [{
        label: 'string',
        value: 'string'
      }, {
        label: 'enum',
        value: 'enum'
      }, {
        label: 'percent',
        value: 'percent'
      }, {
        label: 'integer',
        value: 'integer'
      }, {
        label: 'timetick',
        value: 'timetick'
      }, {
        label: 'boolean',
        value: 'boolean'
      }, {
        label: 'long',
        value: 'long'
      }, {
        label: 'float',
        value: 'float'
      }, {
        label: 'double',
        value: 'double'
      }],
      is_counter_options: [{
        label: '直接获取',
        value: false
      }, {
        label: '运算',
        value: true
      }],
      dialogProgramVisible: false,
      dialogMetricsVisible: false,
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
      metricsTableConfig: {
        selectMode: "single",
        columns: [
          { name: "name", label: "指标标识", width:100},
          { name: "label", label: "指标名称", width:120, type:"template" }, 
          { name: "type", label: "指标分类", type:"enum", enum: "monitor_indicator_type", width:80}, 
          { name: "resourceClass", label: "来源", type: 'template', width:80}, 
          { name: "description", label: "描述", width:150, sortable:false }, 
          { name: "flag", label: "标记", type:"enum", enum: "system_flag", width:80}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:100}
        ],
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      programPage: [],
      metricsPage: []
    }
  },
  created() {
    this.form.resourceClass = this.$route.query.selectClass
    this.resourceList = this.$store.getters.resourceInfo
  },
  methods: {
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
    getMetricsList(config) {
      if(!config) {
        config = {filters: []}
      }
      config['selectClass'] = this.form.resourceClass
      metricsService.queryMetricsList(config).then(res => {
        if(res.status == 200) {
          this.metricsPage = res.data.rows
          this.metricsTableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
    closeProgram() {
      this.form.programDataId = null
      this.form.programData = null
    },
    closeMetrics() {
      this.form.metricsDataId = null
      this.form.metricsData = null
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
          let optionLabel = []
          for (let val of this.form.items.values()) {
            optionName.push(val.name)
            optionLabel.push(val.label)
            if (val.label == null || val.name == null || val.label == '' || val.value == '') {
              this.$message({
                message: '有指标项标识或指标项名称漏填',
                type: 'warning',
              })
              return false
            }

          }

          let new_optionName = Array.from(new Set(optionName))
          let new_optionLabel = Array.from(new Set(optionLabel))
          if (new_optionName.length != this.form.items.length
            || new_optionLabel.length != this.form.items.length) {
            this.$message({
              message: '有指标项标识或指标项名称重复',
              type: 'warning',
            });
            return false;
          }


          if (this.form.label == '')
            this.form.label = this.form.name

          metricsService.saveMetrics(this.form).then(res => {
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
      this.form.items.unshift({alias: this.aliasMap[this.form.items.length]})
    },
    delOption(row, index) {
      this.form.items.splice(index, 1)
      this.form.items.forEach((item, index) => {
        item.alias = this.aliasMap[index]
      })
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
    confirmMetrics () {
      const selectedMetrics = this.$refs.metricsTable.getSelection()
      if (selectedMetrics == null) {
        this.$message({
          message: '请选择指标',
          type: 'warning'
        });
        return
      }
      this.form.metricsData = {}
      this.form.metricsData.id = selectedMetrics.id
      this.form.metricsData.label = selectedMetrics.label
      this.form.metricsDataId = selectedMetrics.id
      this.dialogMetricsVisible = false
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