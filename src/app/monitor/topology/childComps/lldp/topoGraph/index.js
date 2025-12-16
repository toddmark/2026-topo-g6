import TopoToolbar from "./toolbar/index.vue";
import TopoDrawer from "./drawer/index.vue";
import TopoCanvas from "./canvas/index.vue";
import { computed } from "vue";

export default {
  name: "TopoGraph",
  props: {
  },
  inject: {
    graph: { default: null },
    topologyId: { default: '' }
  },
  components: {
    TopoToolbar,
    TopoDrawer,
    TopoCanvas
  },
  data() {
    return {
      drawerExpanded: false,
      dialogVisible: false,
    };
  },
  methods: {
    toggleDrawer() {
      this.drawerExpanded = !this.drawerExpanded;
    },
  },
};
