import HealthRuleBase from './ruleBase.vue'
import healthRuleService from '@/api/operation/healthRuleService.js';

export default {
  name: 'healthRuleEdit',
  components: {
    'rule-base': HealthRuleBase
  },
  data() {
    return {
      rule: {
        categoryList: [],
        resourceIdList: [],
        ipList: []
      },
      readonlyList: []
    }
  },
  mounted() {
    this.getData(this.$route.params.id).then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['rule'] )
      })
    })
  },
  computed: {},
  methods: {
    getData(id) {
      return healthRuleService.getRule(id).then(res => {
        if (res.status === 200) {
          this.rule = res.data;
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    goBack() {
      this.$refs.base.checkChangedAndGo();
    },
    saveRule() {
      this.$refs.base.validate((valid,unPassFields) => {
        if (valid) {
          healthRuleService.editRule(this.rule).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.getData(this.rule.id).then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              });
            } else {
              this.$errorTip(res.message)
            }
          })
        } else {
          if(unPassFields==='resource'){
            this.$errorTip("资源名称与管理IP不能同时为空")
          }else {
            return false;
          }
        }
      });
    },
    addRule() {
      this.$toPage({
        name: 'healthRuleAdd'
      })
    }
  }
};
