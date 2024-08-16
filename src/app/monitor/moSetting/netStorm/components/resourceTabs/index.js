import utils from "@/utils/utils";
import {
  rootMutaion,
  resourceMutations,
  linkMutations,
  portMutations,
} from "../../store/index";

import ResourceList from "../resourceList/index.vue";
import ResourceTopo from "../resourceTopo/index.vue";

import { edgesToG6, nodesToG6, getNodeId } from "../resourceTopo/utils/index";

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

      this.ifResourceTopoShown =
        this.ifResourceTopoShown || ifSelectResourceTopo;
    },
    addResource(params) {
      resourceMutations.add({ ...params, uuid: this.uuid });

      // 等待渲染完成
      setTimeout(() => {
        if (this.$refs.resourceTopo) {
          const { list } = params;
          const newNodes = nodesToG6({ nodes: list, vm: this });

          newNodes.forEach((node) => {
            this.$refs.resourceTopo.$refs.topo.G6UtilIns.graph.addItem(
              "node",
              node
            );
          });
        }
      }, 0);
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
    updateGraphItem(params) {
      // 等待渲染完成
      setTimeout(() => {
        if (this.$refs.resourceTopo) {
          const { resourceId } = params;
          const { graph } = this.$refs.resourceTopo.$refs.topo.G6UtilIns;
          const resource = resourceMutations.get({
            uuid: this.uuid,
            resourceId,
          });
          const item = graph.findById(getNodeId({ node: resource }));
          const newNodes = nodesToG6({ nodes: [resource], vm: this });

          newNodes.forEach((node) => {
            this.$refs.resourceTopo.$refs.topo.G6UtilIns.graph.updateItem(
              item,
              node
            );
          });
        }
      });
    },
    addPort(params) {
      portMutations.add({ ...params, uuid: this.uuid });
      this.updateGraphItem(params);
    },
    deletePort(params) {
      portMutations.delete({ ...params, uuid: this.uuid });
      this.updateGraphItem(params);
    },
    changeUnsaveTrue(evt) {
      this.$emit("change-unsave-true", evt);
    },
  },
};
