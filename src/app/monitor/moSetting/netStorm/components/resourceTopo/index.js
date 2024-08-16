import loadingJSON from "@/app/monitor/topology/g6Assets/loading.json";
import { timeoutPromise } from "@/utils/index";
import Topo from "@/app/components/topoBox/topo/index.vue";

import {
  state,
  resourceMutations,
  linkMutations,
  portMutations,
} from "../../store/index";
import Tool from "../topoTool/index.vue";
import PortListDialog from "../portListDialog/index.vue";
import AddResourceDialog from "../addResourceDialog/index.vue";
import {
  edgesToG6,
  nodesToG6,
  changeArrangementMode,
  getLayoutMap,
} from "./utils/index";

export default {
  name: "ResourceTopo",
  components: { Tool, Topo, PortListDialog, AddResourceDialog },
  props: {
    topology: {
      type: Object,
      default: () => ({}),
    },
    readonly: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      loading: false,
      lottieOptions: { jsonData: loadingJSON },
      loadingText: "",
      addResourceDialogVisible: false,
      layoutMap: getLayoutMap(),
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
      return edgesToG6({
        edges: state.resourceLinks,
        nodes: state.resourceList,
      });
    },
    nodes() {
      return nodesToG6({ nodes: state.resourceList, vm: this });
    },
    selected() {
      return this.resourceList.map((item) => item.resourceId);
    },
    zoom() {
      return this.topology.zoom;
    },
    translate() {
      return this.topology.translate;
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
        case "layoutType":
          this.$emit("change-unsave-true");
          changeArrangementMode({ params, topoBox: this });
          break;
        case "addPhyNode":
          this.addResourceDialogVisible = true;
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
      const events = {};

      if (!this.readonly) {
        events.nodeDblClick = (evt) => {
          const { item } = evt;
          const model = item.getModel();
          this.$refs.portListDialog.toggleVisible({
            list: model.portList,
            model,
          });
        };
        events.nodeDragStart = (evt) => {
          this.$emit("node-drag-start", evt);
        };
      }

      return events;
    },

    addResource({ resourceList, resourceLinks }) {
      resourceMutations.add({ list: resourceList });
      linkMutations.add({ list: resourceLinks });

      const newNodes = nodesToG6({ nodes: resourceList, vm: this });
      const newEdges = edgesToG6({ edges: resourceLinks });

      newNodes.forEach((node) => {
        this.$refs.topo.G6UtilIns.graph.addItem("node", node);
      });

      newEdges.forEach((edge) => {
        this.$refs.topo.G6UtilIns.graph.addItem("edge", edge);
      });
    },

    changePort({ model, list }) {
      const { resourceId } = model;

      // 更新store
      portMutations.set({ resourceId, list });

      // 更新拓扑图
      const { graph } = this.$refs.topo.G6UtilIns;
      const item = graph.findById(model.id);
      model.portList = list;
      graph.updateItem(item, model);
    },
  },
};
