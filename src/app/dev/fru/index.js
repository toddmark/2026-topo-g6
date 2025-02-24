import { getObject } from "@/utils/index";
import { getTree } from "./utils/config";
import TypeTable from "./components/typeTable/index.vue";
import ContentTable from "./components/contentTable/index.vue";

export default {
  name: "FRU",
  components: { TypeTable, ContentTable },
  data() {
    return {
      tree: [],
      selectedData: null,
    };
  },
  computed: {
    isRoot() {
      return this.selectedData && this.selectedData.id === -1;
    },
    selectedFruType() {
      const data = getObject(this.selectedData);
      return data.value;
    },
  },
  created() {
    this.getTree();
  },
  mounted() {
    this.setDefaultCheck();
  },
  methods: {
    getTree() {
      this.tree = getTree();
    },
    setDefaultCheck() {
      const node = this.tree[0];

      if (node) {
        this.setCurrentNode(node);
      }
    },
    setCurrentNode(node) {
      this.$refs.tree.setCurrentKey(node.id);
      this.nodeClick(node);
    },
    nodeClick(data) {
      if (!data) return;

      this.selectedData = null;
      this.$nextTick(() => {
        this.selectedData = data;
      });
    },
    // 树节点的内容区的渲染
    renderContent(h, { data }) {
      return (
        <div class="custom-tree-node">
          <div class="label-icon" title={data.label}>
            {data.label}
          </div>
        </div>
      );
    },
  },
};
