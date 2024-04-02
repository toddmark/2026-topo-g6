import planService from "@/api/discovery/planService.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import radarDark from "../radar-dark.json"
import radarLight from "../radar-light.json"

export default {
  props: {
    name: ""
  },
  components: {
    metaResource,
  },
  computed: {
    radar(){
      if(this.$$theme == 'dark'){
        return {jsonData: radarDark};
      }else{
        return {jsonData: radarLight};
      }
    }
  },
  created() {
  },
  data() {
    return {
      plan: {
        label: "",
        mode: "res_comp",
        importMode: "manual",
        method: "direct",
        ipRanges: [],
        excludeIpRanges: [],
        metaClasses: [],
        excludeMetaClasses: [],
        depthLimit: 3
      },
      meta: "all",
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        ipRanges: [{ required: true, type: "array", message: "不能为空", trigger: "blur" }],
        metaClasses: [{ required: true, message: "不能为空", trigger: "change" }],
      }
    }
  },
  methods: {
    goBack(){
      this.$toPage("discoveryPlan", true);
    },
    save(){
      this.$refs.form.validate((valid) => {
        if (valid) {
          planService.save(this.plan).then(res => {
            if(res.status == 200){
              this.$success("保存成功");
              this.$toPage({name: "discoveryPlanEdit", params:{ id: res.data.id} }, true)
            }else{
              this.$error("保存失败", res);
            }
          }).catch(err => {
            this.$error("保存失败", err);
            console.log(err);
          })
        } else {
          return false
        }
      })
    },
  },
  watch: {
    "meta":{
      handler(val){
        if(val == "all"){
          this.plan.metaClasses.splice(0, this.plan.metaClasses.length);
        }
      }
    },
  },
};