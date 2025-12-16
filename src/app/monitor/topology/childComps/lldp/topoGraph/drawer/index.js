import { getDrawerList } from '../utils/lldpData';
import DrawerList from './drawerList/index.vue';

export default {
  name: "TopoDrawer",
  components: {
    DrawerList
  },
  props: {
    drawerExpanded: {
      type: Boolean,
      default: true,
    },
    parentVm: {
      type: Object,
      default: null,
    }
  },
  data() {
    return {
      drawerList: [],
    };
  },
  computed: {
    switchIcon() {
      return (
        (this.drawerExpanded ? "to-left" : "to-right") +
        (this.$$theme === "light" ? "-light" : "-dark")
      );
    },
    lldpGraph() {
      // 确保topoCanvasRef存在且getLldpGraph方法可用
      return this.parentVm.$refs.topoCanvas?.getLldpGraph || null;
    }
  },
  methods: {
    toggleDrawer() {
      this.$emit("toggle-drawer");
    },
    initList() {
      const topoData = this.lldpGraph.save();
      this.drawerList = getDrawerList(topoData);
    }
  },
};
