import discoveryService from "@/api/discovery/discover.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import radarDark from "../radar-dark.json"
import radarLight from "../radar-light.json"

export default {
  components: {
    metaResource,
    samplingSelect,
  },
  props: {
    title: {
      type: String,
      default: "资源刷新"
    },
    plan: {
      type: Object,
      required: true
    },
    mode:{
      type: String,
      default: "free"
    },
    disableItems: {
      type: Object,
      default: () => ({}),
    },
    hideMap: {
      type: Object,
      default: () => ({
        samplingAppId: false,
      }),
    },
    formProps: {
      type: Object,
      default: () => ({}),
    }
  },
  data() {
    let params = JSON.parse(JSON.stringify(this.plan));
    params.mode = "res_comp";
    params.importMode = "auto";
    return {
      params: params,
      meta: "custom",
      visible: true,
      rules:{
        ipRanges: [{ type: "array", required: true, message: "不能为空", trigger: "change" }],
        label: [{ required: true, message: "不能为空", trigger: "blur" }]
      },
    };
  },
  computed: {
    radar(){
      if(this.$$theme == 'dark'){
        return {jsonData: radarDark};
      }else{
        return {jsonData: radarLight};
      }
    },
    // rules() {
    //   const rules = {};

    //   if (this.params.method !== "refresh") {
    //     rules.;
    //   }

    //   // method 切换时，清空 ipRanges 校验
    //   this.$nextTick(() => {
    //     this?.$refs?.form?.clearValidate("ipRanges");
    //   });

    //   return rules;
    // },
    disabled() {
      return this.mode == 'static';
    },
    metaDisabled() {
      const { meta } = this.disableItems;
      const ifBool = typeof meta === "boolean";

      return ifBool ? meta : this.disabled;
    },
    metaClassesDisabled() {
      const { metaClasses } = this.disableItems;
      const ifBool = typeof metaClasses === "boolean";

      return ifBool ? metaClasses : this.disabled;
    },
    excludeMetaClassesDisabled() {
      const { excludeMetaClasses } = this.disableItems;
      const ifBool = typeof excludeMetaClasses === "boolean";

      return ifBool ? excludeMetaClasses : this.disabled;
    },
  },
  created() {
  },
  methods: {
    onMethodChange(val){
      if(val == "recursion"){
        this.params.depthLimit = 3;
      }
    },
    async start(){
      const result = await this.$refs.discoverForm.validate();

      if (!result) return;

      discoveryService.start(this.params).then(res => {
        if(res.status == 200){
          this.close(res.data);
        }else{
          this.$errorTip("启动失败:" + res.message);
        }
      }).catch( err => {
        this.$errorTip("启动失败:" + err);
      });
    },
    close(id){
      if(id != null){
        this.$nextTick(() => {
          this.$emit("done", id);
        });
      }else{
        this.$emit("done", null);
      }
    },
  },
  watch: {
  },
};
