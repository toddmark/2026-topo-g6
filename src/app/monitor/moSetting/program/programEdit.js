import programService from '@/api/monitor/moSetting/program/programService'
import metricsService from '@/api/monitor/moSetting/metrics/metricsService'
import Shell from './programItems/shell.vue'
import Snmp from './programItems/snmp.vue'
import Sql from './programItems/sql.vue'
export default {
  name: 'programEdit',
  components: {
    Snmp,
    Shell,
    Sql
  },
  data() {
    return {
      id: null,
      form: {
        id: null,
        name: "",
        label: "",
        type: "",
        script: "",
        attachment: "",
        parameters: {
          params: []
        },
        flag: "",
        description: ""
      },
      back: {},
      rules: {
        name: [
          { required: true, message: '请输入程序标识', trigger: 'blur' }
        ],
        type: [
          { required: true, message: '请输入类型', trigger: 'blur' }
        ],
      },
      activeNames: ['1', '2', '3'],
      table: [],
      tableConfig: {
        selectMode: "null",
        columns: [{ name: "resourceClass", label: "资源类型" },
        { name: "name", label: "指标标识", type: "router", router: { name: "metricsDetail", params: "id" } },
        { name: "label", label: "指标名称" },
        { name: "type", label: "指标分类", type: "enum", enum: "monitor_indicator_type" },
        { name: "description", label: "描述", sortable: false }],
        stripe: false
      },
      initialData: null
    }
  },
  created() {
    this.id = this.$route.params.id
    this.getData()
  },
  methods: {
    receive(val) {
      this.form.script = val
    },
    getData() {
      programService.getProgramInfo(this.id).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          this.$nextTick(() => {
            this.initialData = JSON.stringify(this.form)
          })
        } else {
          this.$message.error(res.message);
        }
      })
      metricsService.getMetricsByProgramId(this.id).then(res => {
        if (res.status === 200) {
          this.table = res.data ? res.data : {}
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      if(JSON.stringify(this.form) !== this.initialData) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'program'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'program'
        }, true)
      }
    },
    goAdd() {
      this.$toPage({
        name: 'programAdd'
      });
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {

          let optionName = []
          let optionLabel = []
          for (let val of this.form.parameters.params.values()) {
            optionName.push(val.name)
            optionLabel.push(val.label)
            if (val.label == null || val.name == null || val.label == '' || val.name == '') {
              this.$message({
                message: '有选项值或选项名称漏填',
                type: 'warning',
              });
              return false
            }
          }

          let new_optionName = Array.from(new Set(optionName))
          let new_optionLabel = Array.from(new Set(optionLabel))
          if (new_optionName.length != this.form.parameters.params.length
            || new_optionLabel.length != this.form.parameters.params.length) {
            this.$message({
              message: '有选项值或选项名称重复',
              type: 'warning',
            });
            return false;
          }

          if (this.form.script == '') {
            this.$message({
              message: '请输入脚本',
              type: 'warning',
            });
            return false;
          }

          if (this.form.label == '')
            this.form.label = this.form.name
          this.back = this.form

          programService.editProgram(this.id, this.back).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              this.$toPage({ name: 'program' }, true)
            } else
              this.$message.error(res.message)
          })
        } else {
          return false;
        }
      });
    },
  },
};