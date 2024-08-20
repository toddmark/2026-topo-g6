import { getObject } from "@/utils/index";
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
    resource: {
      type: Object,
      default: () => ({}),
    },
    readonly: {
      type: Boolean,
      default: false,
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
      return this.list.map((item) => item.portIndex);
    },
    resourceId() {
      const resource = getObject(this.resource);
      return resource.resourceId;
    },
  },
  methods: {
    openAddPortDialog() {
      this.addPortDialogVisible = true;
    },
    singleDeletePort(row) {
      this.$emit("delete-port", {
        resourceId: this.resourceId,
        list: [row],
      });
    },
    batchDeletePort() {
      const selection = this.$refs.portTable.getSelection();
      this.$emit("delete-port", {
        resourceId: this.resourceId,
        list: selection,
      });
    },
    addPort(list) {
      this.$emit("add-port", {
        resourceId: this.resourceId,
        list,
      });
    },
  },
};
