import loadingJSON from "@/app/monitor/topology/g6Assets/loading.json";
import { timeoutPromise } from "@/utils/index";
import { snapshot, changeArrangementMode } from "./utils/index";
import Tool from "./tool/index.vue";
import Topo from "./topo/index.vue";

export default {
  name: "TopoBox",
  props: {
    data: {
      type: Object,
      default: () => ({}),
    },
    layoutMap: {
      type: Object,
      default: () => ({}),
    },
    downloadImageName: {
      type: String,
      default: "拓扑图",
    },
    showCreateLinkBtn: {
      type: Boolean,
      default: false,
    },
  },
  components: { Tool, Topo },
  data() {
    return {
      loading: false,
      lottieOptions: { jsonData: loadingJSON },
      loadingText: "",
    };
  },
  methods: {
    handleToolClick(params = {}) {
      const { type } = params;
      const { topo } = this.$refs;
      const { graph } = topo.G6UtilIns;

      switch (type) {
        case "zoomOut":
          const { x: outX, y: outY } = graph.getGraphCenterPoint();
          graph.zoom(1.1, { x: outX, y: outY });
          break;
        case "zoomIn":
          const { x: inX, y: inY } = graph.getGraphCenterPoint();
          graph.zoom(0.9, { x: inX, y: inY });
          break;
        case "adjust":
          graph.fitView([20, 20, 20, 20]);
          break;
        case "restore":
          graph.zoomTo(1);
          graph.fitCenter();
          break;
        case "fullscreen":
          topo.$refs.rootDom.requestFullscreen();
          break;
        case "eagleEye":
          topo.toggleMinimap();
          break;
        case "snapshot":
          snapshot({ topoBox: this });
          break;
        case "layoutType":
          changeArrangementMode({ params, topoBox: this });
          break;
        default:
          break;
      }

      this.$emit("toolClick", { type });
    },
    async changeLoading({ loading, text = "" }) {
      if (text) {
        this.loadingText = text;
      }

      if (loading) {
        this.loadingStartTime = Date.now();
      } else {
        const minInterval = 300;
        const interval = Date.now() - this.loadingStartTime;

        if (interval < minInterval) {
          const timeout = minInterval - interval;
          await timeoutPromise({ timeout });
        }
      }

      this.loading = loading;
    },
    beforeFirstLayout() {
      this.changeLoading({ loading: true, text: "拓扑图渲染中..." });
      this.$emit("beforeFirstLayout");
    },
    afterFirstLayout() {
      this.changeLoading({ loading: false });
      this.$emit("afterFirstLayout");
    },
  },
};
