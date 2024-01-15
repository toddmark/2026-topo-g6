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
        title: "海得工业网管智能软件监测报告",
        description: "",
        resourceType: "all",
        categoryList: this.$store.getters.dictionaryInfo['health_category'].options.map(item=>item.value),
        resourceIdList: [],
        ipList: [],
        flag: "1"
      },
      readonlyList: []
    }
  },
  mounted() {

  },
  computed: {},
  methods: {
    goBack() {
      this.$refs.base.checkChangedAndGo();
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
