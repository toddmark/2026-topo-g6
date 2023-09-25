import planService from "@/api/discovery/planService.js";
import metaResource from "@/app/components/meta/resource/index.vue";

export default {
  props: {
    name: ""
  },
  components: {
    metaResource,
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      names: ['1', '2'],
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
      meta: "custom",
      rules: {
        label: [{ required: true, message: "名称不能为空", trigger: "blur" }],
        ipRanges: [{ required: true, message: "名称不能为空", trigger: "blur" }]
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
              this.$error("保存失败:" + res.message);
            }
          }).catch(err => {
            this.$error("保存失败:" + err);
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