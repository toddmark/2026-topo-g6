import HealthRuleBase from './ruleBase.vue'
import healthRuleService from '@/api/operation/healthRuleService.js';

export default {
  name: 'healthRuleView',
  components: {
    'rule-base': HealthRuleBase
  },
  data() {
    return {
      rule: {
        categoryList: [],
        resourceIdList: [],
        ipList: [],
        healthReportStyle:[{},{},{},{},{},{}]
      },
      readonlyList: ["label","description","resourceType","ipList","resourceIdList","健康标题","单位","水印","技术支持","报告出品","二维码"]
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
          if (this.rule.healthReportStyle && this.rule.healthReportStyle.length) {
            this.rule.healthReportStyle.sort((a, b) => a.sort - b.sort);
          } else {
            this.rule.healthReportStyle = JSON.parse(JSON.stringify(HealthRuleBase.reportStyles(this.$$hiteConfig.health.config.healthRule)));
            this.rule.healthReportStyle.forEach(item => item.enable = false);
          }
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    goBack() {
      this.$refs.base.checkChangedAndGo();
    },
    editRule() {
      this.$toPage({
        name: 'healthRuleEdit',
        params: {
          id: this.rule.id
        }
      }, true)
    }
  }
};
