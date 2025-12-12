import deviceLinkService from "@/api/monitor/deviceLinkService";
import Topograph from "../topoGraph/index.vue";
import HelpSolt from "./partial/helpSolt.vue";
import { handleServerData } from "../topoGraph/utils/lldpData.js";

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
    resourceIds() {
      if (!this.graph) return [];
      const nodes = this.graph.getNodes();
      const edges = this.graph.getEdges();
      if (!nodes || !nodes.length) return [];
      if (!edges || !edges.length) return [];

      const resourceIds = nodes
        .map((node) => {
          const model = node.getModel();
          // 根据 G6 图节点的数据结构提取 resourceId
          return model.resourceId || model.id;
        })
        .filter((id) => id !== undefined && id !== null);
        // 提取边的resourceId
      const edgeResourceIds = edges
        .map((edge) => {
          const model = edge.getModel();
          return model.resourceId;
        }).filter((id) => id !== undefined && id !== null);
      // 合并节点ID和边的source和target
      resourceIds.push(...edgeResourceIds);
      // 去重
      return [...new Set(resourceIds)];
    },
    topoCanvas() {
      return this.$refs.topoGraph.$refs.topoCanvas;
    },
  },
  methods: {
    handleClose() {
      this.$emit("update:visible", false);
    },
    initData() {
      deviceLinkService
        .deviceLinkLLdp(this.resourceIds.join(","), this.topologyId)
        .then((res) => {
          this.loading = false;
          if (res.status === 200) {
            this.resData = res.data;

            const result = handleServerData({
              resourceIds: this.resourceIds,
              data: structuredClone(this.resData),
            });

            if (result.nodes && result.nodes.length) {
              this.topoCanvas.addElement({
                elements: structuredClone(result.nodes),
                topologyId: this.topologyId,
              });
            }

            if (result.links && result.links.length) {
              this.topoCanvas.addLine({
                elements: structuredClone(result.links),
                topologyId: this.topologyId,
              });
            }

          }

        });
    },
  },
};
