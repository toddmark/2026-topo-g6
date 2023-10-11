import discoveryService from "@/api/discovery/discover.js";
import metaResource from "@/app/components/meta/resource/index.vue";


export default {
  props: {
    plan: {
      type: Object,
      required: true
    },
  },
  components: {
    metaResource
  },
  computed: {
  },
  created() {
    this.plan.mode = "res_comp";
    // this.plan.
  },
  data() {
    return {
    };
  },
  methods: {
    start(){
      let params = this.plan;
      discoveryService.start(params).then(res => {
        if(res.status == 200){
          this.close();
          this.$toPage({name: "discoveryRecordDetail", params :{id:res.data}});
        }else{
          this.$error("启动失败", res);
        }
      }).catch( err => {
        this.$error("启动失败", err);
      });
    },
    close(){
      this.$emit("close");
    },
  },
  watch: {
  },
};