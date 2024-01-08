import RuleBase from './ruleBase.vue'
import healthRuleService from '@/api/operation/healthRuleService.js';
import './mock.js';

export default {
  name: 'reportRuleView',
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
      readonlyList: ["label","title","description","resourceType","categoryList","ipList","resourceIdList"]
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
