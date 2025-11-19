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
    source: {
      type: String,
      default: "",
    }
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
        const resortTree = (branch, parentId) => {
          branch.forEach((item, index) => {
            if (item.children && item.children.length > 0) {
              resortTree(item.children, item.id);
            }
            const { id, isLeaf } = item;
            if (!item.isLeaf && item.children.length === 0) {
              item.disabled = true;
            }
            if (this.source === 'discover') {
              if (item.type ==='role') {
                item.disabled = true;
              }
            }
          });
        };
        resortTree(treeData, 0);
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
      const nodes = this.$refs.virtualNodeTree.getCheckedNodes(true);

      if (!nodes || nodes.length === 0) {
        return this.$message({
          message: "请选择拓朴图",
          type: "warning",
        });
      }
      const ids = nodes.map(node => node.id)
      this.$emit("confirm", { ids });
    },
  },
};
