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
        ipList: [],
        healthReportStyle: [{}, {}, {}, {}, {}, {}]
      },
      readonlyList: []
    }
  },
  mounted() {
    this.getData(this.$route.params.id).then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['rule'])
      })
    })
  },
  computed: {},
  methods: {
    getData(id) {
      return healthRuleService.getRule(id).then(res => {
        if (res.status === 200) {
          this.rule = res.data;
          if (this.rule.healthReportStyle && this.rule.healthReportStyle.length) {
            this.rule.healthReportStyle.sort((a, b) => a.sort - b.sort);
          } else {
            this.rule.healthReportStyle = JSON.parse(JSON.stringify(HealthRuleBase.reportStyles(this.$$hiteConfig.health.config.healthRule)));
            this.rule.healthReportStyle.forEach(item => item.enable = false);
          }
        } else {
          if (res.status === 404) {
            this.$errorTip("规则不存在")
          } else {
            this.$errorTip(res.message)
          }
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
          this.$backPage({
            to: {
              name: "healthRules",
            },
            close: true,
          });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({
          to: {
            name: "healthRules",
          },
          close: true,
        });
      }
    },
    saveRule() {
      this.$refs.base.validate((valid, unPassFields) => {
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
          if (unPassFields === 'resource') {
            this.$errorTip("资源名称与管理IP不能同时为空")
          } else {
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
