import trapSetting from '@/app/monitor/moSetting/trapSetting/index.vue';
import syslogSetting from '@/app/monitor/moSetting/syslogSetting/index.vue';
export default {
    name: "logRule",
    components: {
      syslogSetting,
      trapSetting,
    },
    data(){
      return {
        currType: "trap",
      }

    },
    computed: {
    },
    created() {
    },
    methods: {
      ruleTypeChange(type) {
        this.currType = type
      }
    },
  };