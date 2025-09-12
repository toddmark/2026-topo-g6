import Checkerboard from "../checkerboard/index.vue";
import SubnetCList from "../subnetCList/index.vue";
import { getScanStatus } from "./utils/request";

const defaultActiveTab = "checkerboard";

export default {
  name: "SubnetCTabs",
  components: { Checkerboard, SubnetCList },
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
      localNode: { ...this.node },
    };
  },
  computed: {
    loading() {
      // 如果节点正在扫描，那么tabs应该显示加载状态
      return this.localNode.onScanning;
    },
    isCheckboardUseLoading() {
      // 如果节点正在扫描，那么棋盘格不应该显示加载状态
      return !this.loading;
    },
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
      this.refresh();
    },
    refresh() {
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
      const { result } = await getScanStatus({
        subnet: this.node.subnet,
        vm: this,
      });

      // 100%时，更新节点状态
      if (result.scanProgress === 100) {
        this.localNode.scanProgress = 100;
        this.localNode.loadingText = "IP子网扫描完成！";
        this.localNode.loadingTextDot = "false";

        // 1.5秒后更新节点状态，避免加载状态一闪而过
        setTimeout(() => {
          this.localNode.onScanning = false;
          this.refresh();
        }, 1500);
      } else {
        // 未100%时，更新节点状态
        this.localNode.loadingText = "IP子网扫描中";
        this.localNode.loadingTextDot = "true";
        this.localNode = { ...this.localNode, ...result };
      }
    },
  },
};
