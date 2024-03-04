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
    dataRefreshSeconds: {
      type: Number,
      default: 15
    }
  },
  data() {
    return {
      tab0Config: {
        resourceClass: ["network", "host", "webcam", "plc"]
      },
      currentTab: null
    }
  },
  computed: {

  },
  mounted() {

  },
  methods: {
    onTabChanged(currentTab){
      this.currentTab = currentTab
    }
  },
  destroyed() {

  },
}
