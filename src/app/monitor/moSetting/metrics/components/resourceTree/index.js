import { getArray, getObject, getNumber } from "@/utils";
import { preorderTraversal } from "@/utils/tree";
import { getTreeIds } from "./utils/index";
import { getIndicatorTree } from "./utils/request";

export default {
  name: "ResourceTree",
  props: {
    nodeClick: {
      type: Function,
    },
    nodeId: {
      default: null,
    },
    ignore: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      filterText: "",
      treeData: [],
      selectedData: null,
      defaultProps: {
        children: "children",
        label: "label",
      },
    };
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  mounted() {
    this.reload();
  },
  methods: {
    reload(args = {}) {
      let { reloadingNode = this.selectedData } = args;

      this.getData().then(() => {
        reloadingNode = getObject(reloadingNode);
        // id在树中是否存在
        let ifIdOnTheTree = false;
        let firstLeafNode = null;

        preorderTraversal({
          root: this.treeData,
          cb: ({ node }) => {
            const children = getArray(node.children);

            if (!firstLeafNode && children.length === 0) {
              firstLeafNode = node;
            }

            const { metaClass } = node;
            const ifFinded = metaClass === reloadingNode.metaClass;

            ifIdOnTheTree = ifFinded;

            return ifFinded;
          },
        });

        // 如果没有传入selectedId，使用树中的第一个节点
        reloadingNode = ifIdOnTheTree ? reloadingNode : firstLeafNode;

        if (reloadingNode) {
          this.$refs.tree.setCurrentKey(reloadingNode.metaClass);
          this.handleNodeClick(reloadingNode);
        } else {
          this.handleNodeClick(null);
        }
      });
    },
    handleNodeClick(data) {
      this.selectedData = data;
      const ids = getTreeIds({ root: data });
      this.$emit("nodeClick", { data, ids });
    },
    async getData() {
      const { ignore } = this;
      const { success, data, message } = await getIndicatorTree({ ignore });

      if (!success) {
        this.$errorTip(message);
        return;
      }

      this.treeData = data;

      if (this.treeData && this.treeData.length > 0) {
        const firstLeafId = this.getFirstLeafId({ children: this.treeData });
        this.$emit("getFirstLeafId", firstLeafId);
      }
    },
    getFirstLeafId(data) {
      if (!data.children || data.children.length === 0) {
        return data.metaClass;
      } else {
        return this.getFirstLeafId(data.children[0]);
      }
    },
    remove(data) {
      this.$refs.tree.remove(data);
    },
    // 树节点的内容区的渲染
    renderContent(h, { node, data, store }) {
      let { label } = data;
      const customIndicatorCount = getNumber(data.customIndicatorCount);
      const isShowCustomIndicator = customIndicatorCount > 0;

      if (isShowCustomIndicator) {
        label = `${label} (${customIndicatorCount})`;
      }

      return (
        <div class="custom-tree-node">
          <div class="label-icon">{label}</div>
        </div>
      );
    },
  },
};
