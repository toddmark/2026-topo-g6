import HealthRuleBase from './ruleBase.vue'
import healthRuleService from '@/api/operation/healthRuleService.js';

export default {
  name: 'healthRuleAdd',
  components: {
    'rule-base': HealthRuleBase
  },
  data() {
    return {
      rule: {
        label: "",
        description: "",
        resourceType: "all",
        categoryList: this.$store.getters.dictionaryInfo['health_category'].options.map(item=>item.value),
        resourceIdList: [],
        ipList: [],
        flag: "1",
        healthReportStyle:JSON.parse(JSON.stringify(HealthRuleBase.reportStyles(this.$$hiteConfig.health.config.healthRule))),
        title:HealthRuleBase.reportStyles(this.$$hiteConfig.health.config.healthRule)[0].value
      },
      readonlyList: []
    }
  },
  mounted() {
    this.$watchPropsChange(['rule'] )
  },
  computed: {},
  methods: {
    goBack() {
      if(this.unsave) {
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
    saveRule(){
      this.$refs.base.validate((valid,unPassFields) => {
        if (valid) {
          healthRuleService.addRule(this.rule).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.$toPage({
                name: 'healthRuleEdit',
                params: {
                  id: res.data
                }
              }, true)
            }else{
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
    }
  }
};
