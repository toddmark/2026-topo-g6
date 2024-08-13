import { queryPortListWithPeerIp } from "./utils/request";
import { getPortTableConfig } from "./utils/config";

export default {
  name: "AddPortDialog",
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {
      type: Boolean,
      default: false,
    },
    resourceId: {
      type: Number,
    },
    selected: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    visible: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit("change", val);
      },
    },
  },
  data() {
    return {
      portTableConfig: getPortTableConfig({ vm: this }),
      list: [],
    };
  },
  async created() {
    const { resourceId, selected } = this;
    this.loading = true;

    const { list } = await queryPortListWithPeerIp({
      vm: this,
      resourceId,
      selected,
    });
    this.list = list;

    this.loading = false;
  },
  methods: {
    close() {
      this.visible = false;
    },
    confirm() {
      const selection = this.$refs.portTable.getSelection();
      this.$emit("confirm", selection);
      this.close();
    },
  },
};
