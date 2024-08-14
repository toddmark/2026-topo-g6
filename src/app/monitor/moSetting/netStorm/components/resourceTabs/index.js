import { resourceMutations } from "../../store/index";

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
  },
  watch: {
    resourceList: {
      handler(val) {
        resourceMutations.set(val);
      },
      immediate: true,
    },
  },
  data() {
    return {
      activeTab: "resourceList",
    };
  },
};
