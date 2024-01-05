import RuleBase from './ruleBase.vue'
import healthRuleService from '@/api/operation/healthRuleService.js';
import './mock.js';

export default {
  name: 'reportRuleEdit',
  components: {
    'rule-base': RuleBase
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
    this.getData(this.$route.params.id)
  },
  computed: {},
  methods: {
    getData(id) {
      healthRuleService.getRule(id).then(res => {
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
      this.$refs.base.validate((valid) => {
        if (valid) {
          healthRuleService.editRule(this.rule).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.getData(this.rule.id);
            } else {
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    },
    addRule() {
      this.$toPage({
        name: 'healthRuleAdd'
      }, true)
    }
  }
};
