import {
  resourceMutations,
  linkMutations,
  portMutations,
} from "../../store/index";

import ResourceList from "../resourceList/index.vue";
import ResourceTopo from "../resourceTopo/index.vue";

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
  },
  watch: {
    resourceList: {
      handler(val) {
        resourceMutations.set(val);
      },
      immediate: true,
    },
    resourceLinks: {
      handler(val) {
        linkMutations.set(val);
      },
      immediate: true,
    },
  },
  data() {
    return {
      activeTab: "resourceList",
      ifResourceTopoShown: false,
    };
  },
  methods: {
    handleTabClick(ins) {
      const ifSelectResourceTopo = ins.name === "resourceTopo";

      this.ifResourceTopoShown =
        this.ifResourceTopoShown || ifSelectResourceTopo;
    },
    addResource(params) {
      resourceMutations.add(params);
    },
    deleteResource(params) {
      resourceMutations.delete(params);
    },
    addLink(params) {
      linkMutations.add(params);
    },
    addPort(params) {
      portMutations.add(params);
    },
    deletePort(params) {
      portMutations.delete(params);
    },
  },
};
