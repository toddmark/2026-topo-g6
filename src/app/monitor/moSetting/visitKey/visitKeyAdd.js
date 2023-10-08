import visitKeyService from '@/api/monitor/visitKeyService';
import resourceMeta from '@/app/components/meta/resource/index.vue';
import resourceList from './resourceList.vue';

export default {
  name: 'visitKeyAdd',
  components: {
    resourceMeta,
    resourceList
  },
  data() {
    const checkParamsPort = (rule, value, callback) => {
      if(this.form.protocol === 'ssh' || this.form.protocol === 'snmp' || this.form.protocol === 'snmpv3') {
        if (value == null || value == '') {
          callback(new Error('请输入端口'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    }
    const checkParamsUsername = (rule, value, callback) => {
      if(this.form.protocol === 'ssh' || this.form.protocol === 'snmpv3' || this.form.protocol === 'jdbc') {
        if (value == null || value == '') {
          callback(new Error('请输入用户名'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    }
    const checkParamsCommunity = (rule, value, callback) => {
      if(this.form.protocol === 'snmp') {
        if (value == null || value == '') {
          callback(new Error('请输入共同体名'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    }
    return {
      root: "",
      properties: [],
      form: {
        conditions: {},
        description: "",
        flag: "1",
        name: "",
        parameters: {},
        protocol: "",
        resourceClass: ""
      },
      back: {},
      rules: {
        name: [
          { required: true, message: '请输入访问凭据标识', trigger: 'blur' }
        ],
        protocol: [
          { required: true, message: '请输入协议类型', trigger: 'blur' }
        ],
        resourceClass: [
          { required: true, message: '请选择资源类型', trigger: 'blur' }
        ],
        'parameters.username': [
          { required: true, validator: checkParamsUsername,trigger: 'blur' }
        ],
        'parameters.port': [
          { required: true, validator: checkParamsPort, trigger: 'blur' }
        ],
        'parameters.community': [
          { required: true, validator: checkParamsCommunity, trigger: 'blur' }
        ],
      },
      activeNames: ['1', '2', '3'],
      initialData: null
    }
  },
  created() {
  },
  mounted() {
    this.initialData = JSON.stringify(this.form)
  },
  watch: {
    "form.resourceClass": {
      handler(val) {
        let res = this._getMetaClass(val);
        this.properties.splice(0, this.properties.length);
        if (JSON.stringify(res.properties) == "{}") {
          this.$message.error(val + "里没有field值")
        }
        else {
          for (var key in res.properties) {
            this.properties.push({ label: res.properties[key].label, value: res.properties[key].name });
          }
        }
      }
    }
  },
  methods: {
    goback() {
      if(JSON.stringify(this.form) !== this.initialData) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'visitKey'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'visitKey'
        }, true)
      }
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.back = this.form
          visitKeyService.addVisitKey(this.back).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              this.$toPage({
                name: 'visitKeyEdit',
                params: {
                  name: res.data.name
                }
              }, true)
            } else
              this.$message.error(res.message)
          })
        } else {
          return false;
        }
      });
    },
    protocolChange(val) {
      if(val === 'ssh') {
        this.form.parameters.port = '22'
      } else if(val === 'snmp' || val === 'snmpv3') {
        this.form.parameters.port = '161'
      } else {
        this.form.parameters.port = null
      }
    }
  },
};