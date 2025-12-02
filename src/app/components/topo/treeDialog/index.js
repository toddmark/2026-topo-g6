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

        if (this.$isIpRangeRole()) {
          // 过滤掉空的文件夹节点（没有子节点的非叶子节点）
          const filterEmptyFolders = (nodes) => {
            return nodes.filter(item => {
              // 如果是拓扑图（叶子节点），保留
              if (item.isLeaf) {
                return true;
              }
              // 如果是文件夹但没有子节点，过滤掉
              else if (!item.isLeaf && (!item.children || item.children.length === 0)) {
                return false;
              }
              // 如果是文件夹且有子节点，递归处理子节点并保留
              else if (!item.isLeaf && item.children && item.children.length > 0) {
                item.children = filterEmptyFolders(item.children);
                // 如果处理后子节点为空，则过滤掉该文件夹
                return item.children.length > 0;
              }
              // 其他情况保留
              return true;
            });
          };

          this.treeData = filterEmptyFolders(this.treeData);
        }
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
