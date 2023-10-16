import planService from "@/api/discovery/planService.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import radarDark from "./radar-dark.json"
import radarLight from "./radar-light.json"

export default {
  props: {
    name: ""
  },
  components: {
    metaResource,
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
    this.get();
  },
  data() {
    return {
      id: this.$route.params.id,
      plan: {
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
    get(){
      planService.get(this.id).then(res => {
        if(res.status == 200){
          this.plan = res.data;
          if(this.plan.metaClasses == null || this.plan.metaClasses.length == 0){
            this.meta = "all";
          }
        }else{
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
        console.log(err);
      })
    },
    save(){
      planService.save(this.plan).then(res => {
        if(res.status == 200){
          this.$success("保存成功");
          this.plan = res.data;
        }else{
          this.$error("保存失败", res);
        }
      }).catch(err => {
        this.$error("保存失败", err);
        console.log(err);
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