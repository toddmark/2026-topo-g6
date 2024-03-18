import TrapTranslateBase from './base.vue'
import trapTranslateService from '@/api/dev/trapTranslateService.js';

export default {
  name: 'trapTranslateAdd',
  components: {
    TrapTranslateBase
  },
  data() {
    return {
      form: {
        label: null,
        oid: null,
        value: null,
        flag: "1"
      },
      readonlyList: []
    }
  },
  mounted() {
    this.$watchPropsChange(['form'])
  },
  computed: {},
  methods: {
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
          trapTranslateService.createTrapTranslate(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.$toPage({
                name: 'trapTranslateEdit',
                params: {
                  id: res.data.id
                }
              }, true)
            } else {
              this.$errorTip(res.message)
            }
          })
        }
      });
    }
  }
};
