import trapRecognizeService from '@/api/dev/trapRecognizeService.js'
import OidSelect from '@/app/components/oid/select/index.vue'

export default {
  name: 'trapRecognizeAdd',
  components: {
    OidSelect
  },

  data() {
    return {
      form: {
        eventType: 'linkup',
        eventProperty: 'ifIndex',
        oid: "",
        flag: '1',
        value: null,
        portStatus: null,
        description: ""
      },
      rules: {
        oid: [
          { required: true, message: 'OID不能为空', trigger: 'change' }
        ],
        value: [
          { required: true, message: '值不能为空', trigger: 'blur' }
        ],
        portStatus: [
          { required: true, message: '端口状态值不能为空', trigger: 'change' }
        ],
      },
      initialData: null
    }
  },
  created() {
    this.form.eventType = this.$route.query.eventType
    this.form.eventProperty = this.$route.query.eventProperty
  },
  mounted() {
    this.initialData = JSON.stringify(this.form)
  },
  methods: {
    goback() {
      if(JSON.stringify(this.form) !== this.initialData) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'trapRecognize'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'trapRecognize'
        }, true)
      }
    },
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          let params = JSON.parse(JSON.stringify(this.form))
          params.status = {[this.form.value]: this.form.portStatus}
          trapRecognizeService.createTrapRecognize(params).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.$toPage({
                name: 'trapRecognizeEdit',
                params: {
                  id: res.data.id
                }
              }, true)
            } else {
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    },
  },
};