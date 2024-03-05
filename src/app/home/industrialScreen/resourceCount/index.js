import IndustrialScreenBasePanel from "@/app/home/industrialScreen/basePanel/index.vue";
import industrialScreenResourceTypePie from "./typePie/index.vue";

export default {
  name: "industrialScreenResourceCount",
  components: {IndustrialScreenBasePanel,industrialScreenResourceTypePie},
  props: {
    tabChangeSeconds: {
      type: Number,
      default: 15
    },
    config: {
      type: Object,
      default: () => {
        return {
          title: "资源统计",
          tabs: ['设备','IP'],
          tab0ResourceClass: ["network", "host", "webcam", "plc"]
        }
      }
    }
  },
  data() {
    return {
      currentTabIndex: null
    }
  },
  computed: {

  },
  mounted() {

  },
  methods: {
    onApplyTabChange(nextTabIndex){
      if(nextTabIndex===0){
        this.$refs.devicePanel.loadData().then(()=>{
          this.$refs.basePanel.changeTab();
          this.currentTabIndex = nextTabIndex;
        });
      }
    }
  },
  destroyed() {

  },
}
