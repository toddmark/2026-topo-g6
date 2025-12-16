import deviceLinkService from "@/api/monitor/deviceLinkService";
import Topograph from "../topoGraph/index.vue";
import HelpSolt from "./partial/helpSolt.vue";
import { handleServerData } from "../topoGraph/utils/lldpData.js";
import { filterTopoDataBySelection } from "../topoGraph/utils/graph";

export default {
  name: "LldpNeighborDiscovery",
  components: {
    Topograph,
    HelpSolt,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    topologyId: {
      type: [Number, String],
      default: "",
    },
    title: {
      type: String,
      default: "邻居发现",
    },
    graph: {
      type: Object,
      default: () => {
        return null;
      },
    },
    topoConfig: {
      type: Object,
      default: () => {
        return {};
      },
    },
  },
  provide() {
    return {
      graph: this.graph,
      topologyId: this.topologyId,
      topoConfig: this.topoConfig,
    };
  },
  data() {
    return {
      resData: null,
      loading: true,
    };
  },
  watch: {},
  mounted() {
    this.initData();
  },
  computed: {
    selectedResourceIds() {
      if (!this.graph) return [];
      const topoData = filterTopoDataBySelection(this.graph);
      const nodes = topoData.nodes;
      const edges = topoData.edges;
      if (!nodes || !nodes.length) return [];
      if (!edges || !edges.length) return [];

      const resourceIds = nodes
        .map((node) => {
          return node.resourceId;
        })
        .filter((id) => id !== undefined && id !== null);
      // 提取边的resourceId
      const edgeResourceIds = edges
        .map((edge) => {
          return edge.resourceId;
        })
        .filter((id) => id !== undefined && id !== null);
      // 合并节点ID和边的source和target
      resourceIds.push(...edgeResourceIds);
      // 去重
      return [...new Set(resourceIds)];
    },
    allResourceIds() {
      if (!this.graph) return [];
      const topoData = this.graph.save();

      const nodes = topoData.nodes;
      const edges = topoData.edges;
      if (!nodes || !nodes.length) return [];
      if (!edges || !edges.length) return [];

      const resourceIds = nodes
        .map((node) => {
          return node.resourceId;
        })
        .filter((id) => id !== undefined && id !== null);
      // 提取边的resourceId
      const edgeResourceIds = edges
        .map((edge) => {
          return edge.resourceId;
        })
        .filter((id) => id !== undefined && id !== null);
      // 合并节点ID和边的source和target
      resourceIds.push(...edgeResourceIds);
      // 去重
      return [...new Set(resourceIds)];
    },
  },
  methods: {
    topoGraph() {
      return {
        topoCanvas: this.$refs.topoGraph.$refs.topoCanvas,
        topoDrawer: this.$refs.topoGraph.$refs.topoDrawer,
      };
    },
    handleClose() {
      this.$emit("update:visible", false);
    },
    initData() {
      deviceLinkService
        .deviceLinkLLdp(this.selectedResourceIds.join(","), this.topologyId)
        .then((res) => {
          this.loading = false;
          if (res.status === 200) {
            this.resData = res.data;

            const result = handleServerData({
              allResourceIds: this.allResourceIds,
              data: structuredClone(this.resData),
            });

            if (result.nodes && result.nodes.length) {
              this.topoGraph().topoCanvas.addElement({
                elements: structuredClone(result.nodes),
                topologyId: this.topologyId,
              });
            }

            if (result.links && result.links.length) {
              this.topoGraph().topoCanvas.addLine({
                elements: structuredClone(result.links),
                topologyId: this.topologyId,
              });
            }

            this.topoGraph().topoDrawer.initList();
          }
        });
    },
    handleChangeLoading(val) {
      this.loading = val;
    },
  },
};
