import utils from "@/utils/utils";
import {
  rootMutaion,
  resourceMutations,
  linkMutations,
  portMutations,
} from "../../store/index";

import ResourceList from "../resourceList/index.vue";
import ResourceTopo from "../resourceTopo/index.vue";

import {
  edgesToG6,
  nodesToG6,
  addXAndY,
  getNodeId,
} from "../resourceTopo/utils/index";

export default {
  name: "ResourceTabs",
  components: { ResourceList, ResourceTopo },
  props: {
    resourceList: {
      type: Array,
      default: () => [],
    },
    resourceLinks: {
      type: Array,
      default: () => [],
    },
    topology: {
      type: Object,
      default: () => ({}),
    },
    readonly: {
      type: Boolean,
      default: false,
    },
  },
  watch: {
    resourceList: {
      handler(val) {
        resourceMutations.set({ uuid: this.uuid, list: val });
      },
      immediate: true,
    },
    resourceLinks: {
      handler(val) {
        linkMutations.set({ uuid: this.uuid, list: val });
      },
      immediate: true,
    },
  },
  data() {
    const uuid = utils.uuid();
    rootMutaion.init({ uuid });

    return {
      uuid,
      activeTab: "resourceList",
      ifResourceTopoShown: false,
    };
  },
  beforeDestroy() {
    rootMutaion.destory({ uuid: this.uuid });
  },
  methods: {
    handleTabClick(ins) {
      const ifSelectResourceTopo = ins.name === "resourceTopo";

      // 如果拓扑图已经渲染过
      if (this.ifResourceTopoShown) {
        // 等一轮循环，再刷新拓扑图，防止节点位置重叠
        setTimeout(() => {
          this.$refs.resourceTopo.refreshTopo();
        }, 0);
      }

      this.ifResourceTopoShown =
        this.ifResourceTopoShown || ifSelectResourceTopo;
    },
    addResource(params) {
      resourceMutations.add({ ...params, uuid: this.uuid });

      // 等待渲染完成
      setTimeout(() => {
        if (this.$refs.resourceTopo) {
          const { list } = params;
          let newNodes = nodesToG6({ nodes: list, vm: this });

          // 添加x、y坐标
          newNodes = addXAndY({
            nodes: newNodes,
            refTopo: this.$refs.resourceTopo.$refs.topo,
          });

          newNodes.forEach((node) => {
            this.$refs.resourceTopo.$refs.topo.G6UtilIns.graph.addItem(
              "node",
              node
            );
          });
        }
      }, 0);
    },
    sortChange(sort) {
      resourceMutations.sort({ sort, uuid: this.uuid });
    },
    deleteResource(params) {
      resourceMutations.delete({ ...params, uuid: this.uuid });

      // 等待渲染完成
      setTimeout(() => {
        if (this.$refs.resourceTopo) {
          const { graph } = this.$refs.resourceTopo.$refs.topo.G6UtilIns;
          const { list } = params;

          list.forEach((node) => {
            const item = graph.findById(getNodeId({ node }));
            graph.removeItem(item, false);
          });
        }
      }, 0);
    },
    addLink(params) {
      linkMutations.add({ ...params, uuid: this.uuid });

      // 等待渲染完成
      setTimeout(() => {
        if (this.$refs.resourceTopo) {
          const { list } = params;
          const newEdges = edgesToG6({ edges: list });

          newEdges.forEach((edge) => {
            this.$refs.resourceTopo.$refs.topo.G6UtilIns.graph.addItem(
              "edge",
              edge
            );
          });
        }
      }, 0);
    },
    addPort(params) {
      portMutations.add({ ...params, uuid: this.uuid });
    },
    deletePort(params) {
      portMutations.delete({ ...params, uuid: this.uuid });
    },
    changeUnsaveTrue(evt) {
      this.$emit("change-unsave-true", evt);
    },
  },
};
