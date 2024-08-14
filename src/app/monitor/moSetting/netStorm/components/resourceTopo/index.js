import loadingJSON from "@/app/monitor/topology/g6Assets/loading.json";
import { timeoutPromise } from "@/utils/index";
import {
  snapshot,
  changeArrangementMode,
} from "@/app/components/topoBox/utils/index";
import Tool from "../topoTool/index.vue";
import Topo from "@/app/components/topoBox/topo/index.vue";

import { state } from "../../store/index";
import { edgesToG6, nodesToG6 } from "./utils/index";
import portListDialog from "../portListDialog/index.vue";

export default {
  name: "ResourceTopo",
  components: { Tool, Topo, portListDialog },
  data() {
    return {
      loading: false,
      lottieOptions: { jsonData: loadingJSON },
      loadingText: "",
    };
  },
  computed: {
    resourceList() {
      return state.resourceList;
    },
    resourceLinks() {
      return state.resourceLinks;
    },
    edges() {
      return edgesToG6(state.resourceLinks);
    },
    nodes() {
      state.resourceList = state.resourceList.map(item => {
        item.metaClass = item.resourceClass;
        return {
          ...item,
          img: this.__getResourceIcon(item)
        }
      })
      return nodesToG6(state.resourceList);
    },
  },
  methods: {
    handleToolClick(params = {}) {
      const { type } = params;
      const { topo } = this.$refs;
      const { graph } = topo.G6UtilIns;

      switch (type) {
        case "zoomOut":
          graph.zoom(1.1);
          break;
        case "zoomIn":
          graph.zoom(0.9);
          break;
        case "adjust":
          graph.fitView([20, 20, 200, 20]);
          break;
        case "restore":
          graph.zoomTo(1);
          graph.fitCenter();
          break;
        case "fullscreen":
          topo.$refs.rootDom.requestFullscreen();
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

    topoEvent() {
      return {
        nodeDblClick: (evt) => {
          const { item } = evt;
          const model = item.getModel();
          this.$refs.portListDialog.toggleVisible({
            list: model.portList,
            resourceId: model.resourceId,
          });
        }
      }
    }
  },
};
