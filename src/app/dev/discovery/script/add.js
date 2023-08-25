import discoveryScriptService from "@/api/monitor/discoveryScriptService.js";

export default {
  props: {
    name: ""
  },
  components: {
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      names: ['1', '2'],
      discovery: {},
      rules: {
        name: [{ required: true, message: "标识不能为空", trigger: "blur" }]
      }
    }
  },
  methods: {
    goBack(){
      this.$toPage("devDiscovery", true);
    },
    save(){
    }
  },
};