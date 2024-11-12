import { queryCategoryTree } from "./utils/request";

export default {
  name: "TopoTreeDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    defaultCheckedKeys: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      treeData: [],
      loading: false,
    };
  },
  created() {
    this.queryCategoryTree();
  },
  methods: {
    async queryCategoryTree() {
      this.loading = true;

      const { success, treeData, message } = await queryCategoryTree();

      this.loading = false;

      if (success) {
        this.treeData = treeData;
      } else {
        this.treeData = [];
        this.$errorTip(message);
      }
    },
    close() {
      this.$emit("close");
    },
    confirm() {
      const ids = this.$refs.virtualNodeTree.getCheckedKeys();

      if (!ids || ids.length === 0) {
        return this.$message({
          message: "请选择拓朴图",
          type: "warning",
        });
      }

      this.$emit("confirm", { ids });
    },
  },
};
