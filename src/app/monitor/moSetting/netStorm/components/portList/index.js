import { portMutations } from "../../store/index";
import AddPortDialog from "../addPortDialog/index.vue";
import { getPortTableConfig } from "./utils/config";

export default {
  name: "PortList",
  components: { AddPortDialog },
  props: {
    list: {
      type: Array,
      default: () => [],
    },
    resourceId: {
      type: Number,
    },
  },
  data() {
    return {
      portTableConfig: getPortTableConfig({ vm: this }),
      addPortDialogVisible: false,
    };
  },
  computed: {
    selected() {
      return this.list.map((item) => item.id);
    },
  },
  methods: {
    openAddPortDialog() {
      this.addPortDialogVisible = true;
    },
    singleDeletePort(row) {
      portMutations.delete({ resourceId: this.resourceId, list: [row] });
    },
    batchDeletePort() {
      const selection = this.$refs.portTable.getSelection();
      portMutations.delete({ resourceId: this.resourceId, list: selection });
    },
    addPort(list) {
      portMutations.add({ resourceId: this.resourceId, list });
    },
  },
};
