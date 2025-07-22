import Checkerboard from "../checkerboard/index.vue";
import SubnetCList from "../subnetCList/index.vue";
import {getScanStatus} from "./utils/request";

const defaultActiveTab = "checkerboard";

export default {
  name: "SubnetCTabs",
  components: {Checkerboard, SubnetCList},
  props: {
    node: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      activeTab: defaultActiveTab,
      ifShowTabs: false,
      ifListShown: false,
      ifOpenAutoScan: false,
      localNode: {...this.node}
    };
  },
  watch: {
    node: {
      handler(val) {
        this.$nextTick(() => {
          console.log("subnet refreshTabs");
          this.refreshTabs();
        });
      },
      immediate: true,
    },
  },
  created() {
    this.getScanStatus();
  },
  methods: {
    refreshTabs() {
      this.ifShowTabs = false;
      this.activeTab = defaultActiveTab;

      this.$nextTick(() => {
        this.ifShowTabs = true;
      });
    },
    async reload() {
      // 先获取扫描状态，再刷新子组件
      await this.getScanStatus();

      if (this.$refs.checkerboard) {
        this.$refs.checkerboard.reload();
      }

      if (this.$refs.subnetCList) {
        this.$refs.subnetCList.reload();
      }
    },
    handleTabClick(ins) {
      const ifSelectList = ins.name === "list";

      this.ifListShown = this.ifListShown || ifSelectList;
    },
    async getScanStatus() {
      const {result} = await getScanStatus({
        subnet: this.node.subnet,
        vm: this,
      });
      this.localNode = {...this.localNode, ...result}
    },
  },
};
