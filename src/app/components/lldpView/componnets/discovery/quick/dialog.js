import discoveryService from "@/api/discovery/discover.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import radarDark from "./radar-dark.json"
import radarLight from "./radar-light.json"
import discoverForm from "@/app/components/discover/form/index.vue";
import discoveryRecordDetail from '@/app/components/lldpView/componnets/discovery/record/detail.vue'

export default {
  components: {
    metaResource,
    samplingSelect,
    discoveryRecordDetail,
    discoverForm
  },
  props: {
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
    topoName: {
      type: String
    },
    topoLabel: {
      type: String
    },
    topoId: {
      type: Number,
      default: null
    }
  },
  data() {
    let params = JSON.parse(JSON.stringify(this.plan));
    params.mode = "res_comp";
    params.importMode = "auto";
    if(this.topoName !== 'subnet' && this.topoName !== 'default_topology') {
      params.topologyList = [this.topoId]
    }
    return {
      params: params,
      meta: "custom",
      visible: true,
      rules:{
        ipRanges: [{ type: "array", required: true, message: "不能为空", trigger: "change" }],
        label: [{ required: true, message: "不能为空", trigger: "blur" }]
      },
      discoveryDetailId: null,
      viewSwitch: 'quick',
      recordStatus: '',
      showCloseBtn: false,
      disableMap: {
        importMode: true,
        method: true,
        depthLimit: this.disabled,
        ipRanges: true,
        topologyList: true
      },
      hideMap: {
        samplingAppId: false,
        excludeIpRanges: true,
        meta: true,
        excludeMetaClasses: true
      }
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
    start(){
      this.$refs.discoverForm.validate().then((v) => {
        if(v){
          discoveryService.start(this.params).then(res => {
            if(res.status == 200){
              this.discoveryDetailId = res.data
              this.viewSwitch = 'record'
            }else{
              this.$errorTip("启动失败:" + res.message);
            }
          }).catch( err => {
            this.$errorTip("启动失败:" + err);
          });
        }
      });
    },
    stop() {
      discoveryService.stop(this.discoveryDetailId).then(res => {
        if(res.status == 200){
          this.$refs.discoveryRecordDetail.load();
          this.$success("中止成功");
        }else{
          this.$errorTip("中止失败:" + res.message);
        }
      }).catch( err => {
        this.$errorTip("中止失败:" + err);
      });
    },
    close(){
      this.visible = false
      this.viewSwitch = 'quick'
      if(this.recordStatus === 'succeed') {
        this.$emit('refreshTopo')
      }
    },
    recordStatusChange(val) {
      this.recordStatus = val
      if(this.viewSwitch === 'record' && this.recordStatus === 'interrupted') {
        this.showCloseBtn = true
      }
    }
  },
};
