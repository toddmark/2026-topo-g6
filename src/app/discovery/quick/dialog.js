import discoveryService from "@/api/discovery/discover.js";
import metaResource from "@/app/components/meta/resource/index.vue";

export default {
  props: {
    plan: {
      type: Object,
      required: true
    },
    mode:{
      type: String,
      default: "meta"
    }
  },
  components: {
    metaResource
  },
  computed: {
  },
  created() {
    this.plan.mode = "res_comp";
    this.plan.importMode = "auto";
    this.plan.method = "direct";
  },
  data() {
    return {
      ipRanges:[],
      rules:{
        ipRanges: [{ required: true, message: "IP不能为空", trigger: "blur" }]
      }
    };
  },
  methods: {
    start(){
      this.$refs.form.validate((v) => {
        if(v){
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
        }
      });
    },
    close(){
      this.$emit("close");
    },
  },
  watch: {
  },
};