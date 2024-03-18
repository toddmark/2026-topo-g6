import TrapTranslateBase from './base.vue'
import trapTranslateService from '@/api/dev/trapTranslateService.js';

export default {
  name: 'trapTranslateEdit',
  components: {
    TrapTranslateBase
  },
  data() {
    return {
      form: {},
      readonlyList: []
    }
  },
  mounted() {
    this.getData(this.$route.params.id).then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form'])
      })
    })
  },
  computed: {},
  methods: {
    getData(id) {
      return trapTranslateService.getTrapTranslate(id).then(res => {
        if (res.status === 200) {
          this.form = res.data;
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    goBack() {
      if (this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$refs.base.checkChangedAndGo();
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$refs.base.checkChangedAndGo();
      }
    },
    save() {
      this.$refs.base.validate().then(valid => {
        if (valid) {
          trapTranslateService.updateTrapTranslate(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.getData(this.form.id).then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              });
            } else {
              this.$errorTip(res.message)
            }
          })
        }
      });
    },
    add() {
      this.$toPage({
        name: 'trapTranslateAdd'
      })
    }
  }
};
