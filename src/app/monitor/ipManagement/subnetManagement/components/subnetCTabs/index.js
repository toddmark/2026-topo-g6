import DebounceUtil from "@/utils/lodash/debounceUtil";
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
      debounceUtil: new DebounceUtil(),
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
    this.debounceUtil.add(this.reload, 4000);
  },
  beforeDestroy() {
    this.debounceUtil.removeAll();
    this.debounceUtil = null;
  },
  methods: {
    refreshTabs() {
      this.ifShowTabs = false;
      this.activeTab = defaultActiveTab;

      this.$nextTick(() => {
        this.ifShowTabs = true;
      });
    },
    reload() {
      this.getScanStatus();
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
