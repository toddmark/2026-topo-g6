import MibTree from "@/app/components/oid/tree/index.vue";

export default {
  name: "OidDialog",
  components: { MibTree },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      selectedData: null,
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    handleNodeClick(data, node) {
      this.selectedData = data;
    },
    confirm() {
      if (this.selectedData == null) {
        return this.$message({
          message: "请先选择MIB库",
          type: "warning",
        });
      }

      this.$emit("confirm", { data: this.selectedData });
    },
  },
};
