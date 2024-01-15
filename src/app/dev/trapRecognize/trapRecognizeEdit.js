import trapRecognizeService from '@/api/dev/trapRecognizeService.js'
import OidSelect from '@/app/components/oid/select/index.vue'
import { debounce } from "lodash";

export default {
  name: 'trapRecognizeAdd',
  components: {
    OidSelect
  },

  data() {
    return {
      form: {
        id: null,
        eventType: '',
        eventProperty: '',
        oid: "",
        flag: '',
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
  watch: {
    "form.oid": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.form.id = this.$route.params.id
    this.getTrapRecognize().then(() => {
      this.$nextTick(() => {
        this.initialData = JSON.stringify(this.form)
        this.$watchPropsChange(['form'] )
      })
    })
  },
  methods: {
    getTrapRecognize() {
      return trapRecognizeService.getTrapRecognize(this.form.id).then(res => {
        if(res.status == 200) {
          this.form = res.data
          this.$set(this.form, 'value', Object.keys(this.form.status)[0])
          this.$set(this.form, 'portStatus', Object.values(this.form.status)[0])
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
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
          trapRecognizeService.updateTrapRecognize(params).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.getTrapRecognize().then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              })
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