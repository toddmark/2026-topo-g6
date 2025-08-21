import loadingJSON from "@/app/monitor/topology/g6Assets/loading.json";
import { timeoutPromise } from "@/utils/index";
import Topo from "@/app/components/topoBox/topo/index.vue";

import {
  root,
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
  addXAndY,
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
    uuid: {
      type: String,
      default: "",
    },
    resourceList: {
      type: Array,
      default: () => [],
    },
    resourceLinks: {
      type: Array,
      default: () => [],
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
    selected() {
      return this.resourceList.map((item) => item.resourceId);
    },
    zoom() {
      return this.topology.zoom;
    },
    translate() {
      return this.topology.translate;
    },
    topoEvent() {
      const events = {};

      if (!this.readonly) {
        events.nodeClick = (evt) => {
          const { item } = evt;
          const model = item.getModel();
          this.$refs.portListDialog.toggleVisible({
            list: model.portList,
            model,
          });
        };
      }

      return events;
    },
  },
  methods: {
    edgesToG6,
    nodesToG6,
    handleToolClick(params = {}) {
      const { type } = params;
      const { topo } = this.$refs;
      const { graph } = topo.G6UtilIns;

      switch (type) {
        case "zoomOut":
          const {x: outX, y: outY} = graph.getGraphCenterPoint()
          graph.zoom(1.1, {x: outX, y: outY});
          break;
        case "zoomIn":
          const {x: inX, y: inY} = graph.getGraphCenterPoint()
          graph.zoom(0.9, {x: inX, y: inY});
          break;
        case "adjust":
          graph.fitView([20, 20, 20, 20]);
          break;
        case "restore":
          graph.zoomTo(1);
          graph.fitCenter();
          break;
        case "layoutType":
          this.changeUnsaveTrue();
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

    addNodes({ list }) {
      resourceMutations.add({ uuid: this.uuid, list });
      let newNodes = nodesToG6({ nodes: list, vm: this });

      newNodes = addXAndY({ nodes: newNodes, refTopo: this.$refs.topo });

      newNodes.forEach((node) => {
        this.$refs.topo.G6UtilIns.graph.addItem("node", node);
      });
    },

    addLinks({ list }) {
      linkMutations.add({ uuid: this.uuid, list });
      const newEdges = edgesToG6({ edges: list });

      newEdges.forEach((edge) => {
        this.$refs.topo.G6UtilIns.graph.addItem("edge", edge);
      });
    },

    addResource({ resourceList, resourceLinks }) {
      this.addNodes({ list: resourceList });
      this.addLinks({ list: resourceLinks });
    },

    refreshTopo() {
      this.$refs.topo.refresh();
    },

    changePort({ model, list }) {
      const { resourceId } = model;

      // 更新store
      portMutations.set({ uuid: this.uuid, resourceId, list });

      // 更新拓扑图
      this.refreshTopo();
    },

    changeUnsaveTrue() {
      this.$emit("change-unsave-true");
    },
  },
};
