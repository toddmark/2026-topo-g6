import discoveryService from "@/api/discovery/discover.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import radarDark from "../plan/radar-dark.json"
import radarLight from "../plan/radar-light.json"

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
    metaResource,
    samplingSelect
  },
  computed: {
    radar(){
      if(window.localStorage.getItem('theme') == 'dark'){
        return {jsonData: radarDark};
      }else{
        return {jsonData: radarLight};
      }
    }
  },
  created() {
  },
  data() {
    let params = JSON.parse(JSON.stringify(this.plan));
    params.mode = "res_comp";
    params.importMode = "auto";
    params.method = "direct";
    return {
      params: params,
      rules:{
        ipRanges: [{ required: true, message: "IP不能为空", trigger: "blur" }]
      }
    };
  },
  methods: {
    start(){
      this.$refs.form.validate((v) => {
        if(v){
          discoveryService.start(this.params).then(res => {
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