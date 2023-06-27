import programService from '@/api/monitor/moSetting/program/programService'
import Shell from './programItems/shell.vue'
import Snmp from './programItems/snmp.vue'
import Sql from './programItems/sql.vue'
export default {
  name: 'programAdd',
  components: {
    Snmp,
    Shell,
    Sql
  },
  data() {
    return {
      form: {
        name: "",
        label: "",
        type: "shell",
        script: "",
        attachment: "",
        parameters: {
          params: []
        },
        flag: "1",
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
      activeNames: ['1', '2'],
      initialData: null
    }
  },
  mounted() {
    this.initialData = JSON.stringify(this.form)
  },
  methods: {
    receive(val) {
      this.form.script = val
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

          programService.addProgram(this.back).then(res => {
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