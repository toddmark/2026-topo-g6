import RuleBase from './ruleBase.vue'
import healthRuleService from '@/api/operation/healthRuleService.js';
import './mock.js';

export default {
  name: 'reportRuleAdd',
  components: {
    'rule-base': RuleBase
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
      this.$refs.base.validate((valid) => {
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
          return false;
        }
      });
    }
  }
};
