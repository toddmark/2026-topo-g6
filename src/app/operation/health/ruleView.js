import HealthRuleBase from './ruleBase.vue'
import { queryRuleData } from "./utils/request";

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
      readonlyList: ["label","description","resourceType","ipList","resourceIdList","标题","单位","水印","技术支持","报告出品","二维码"]
    }
  },
  mounted() {
    const { id, reportId } = this.$route.params;
    this.getData({ id, reportId, vm: this });
  },
  computed: {},
  methods: {
    async getData(args = {}) {
      const { success, data, message } = await queryRuleData(args);

      if (!success) {
        this.$errorTip(message);
        return;
      }

      if (data) {
        this.rule = data;

        if (this.rule.healthReportStyle && this.rule.healthReportStyle.length) {
          this.rule.healthReportStyle.sort((a, b) => a.sort - b.sort);
        } else {
          this.rule.healthReportStyle = JSON.parse(
            JSON.stringify(
              HealthRuleBase.reportStyles(
                this.$$hiteConfig.health.config.healthRule
              )
            )
          );
          this.rule.healthReportStyle.forEach((item) => (item.enable = false));
        }
      } else {
        this.$errorTip("规则已删除")
      }
    },
    goBack() {
      this.$backPage({
        to: {
          name: "healthRules",
        },
        close: true,
      });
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
