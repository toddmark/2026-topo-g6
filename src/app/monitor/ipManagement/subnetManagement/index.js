import { getArray, getObject } from "@/utils/index.js";
import { levelOrderTraversal } from "@/utils/tree";
import { querySubnet, querySubnetResources } from "./utils/request";
import SubnetTable from "./components/subnetTable/index.vue";
import SubnetCTabs from "./components/subnetCTabs/index.vue";

export default {
  name: "SubnetManagement",
  components: { SubnetTable, SubnetCTabs },
  data() {
    return {
      filterText: "", // text to filter tree
      tree: [],
      // 选中的节点
      selectedData: null,
      // map 资源库中子网的resourceId -> resourceObject
      subnetResourceMap: new Map(),
    };
  },
  computed: {
    ifSubnetC() {
      const data = getObject(this.selectedData);
      const children = getArray(data.children);
      const ifSubnetC =
        this.selectedData && children.length === 0 && data.id !== -1;
      return ifSubnetC;
    },
  },
  watch: {
    filterText(val) {
      this.filterTree(val);
    },
  },
  created() {
    const promList = [];

    promList.push(this.querySubnet());
    promList.push(this.querySubnetResources());

    Promise.all(promList).then(() => {
      const firstNode = this.tree[0];
      this.setCurrentNode(firstNode);
    });
  },
  methods: {
    async querySubnet() {
      const { tree } = await querySubnet({ vm: this });

      this.tree = tree;
    },
    // 请求资源库中的子网数据
    async querySubnetResources() {
      const { list } = await querySubnetResources();
      this.subnetResourceMap = new Map();

      list.forEach((item) => {
        const { id } = item;
        this.subnetResourceMap.set(id, item);
      });
    },
    // 树节点的内容区的渲染
    renderContent(h, { data }) {
      return (
        <div class="custom-tree-node">
          <div class="label-icon">{data.subnet}</div>
        </div>
      );
    },
    nodeClick(data) {
      console.log("nodeClick", data);
      if (!data) return;

      this.selectedData = null;
      this.$nextTick(() => {
        this.selectedData = data;
      });
    },
    setCurrentNode(node) {
      this.$refs.tree.setCurrentKey(node.id);
      this.nodeClick(node);
    },
    clickSubnetTitle(data) {
      const { row } = data;

      const node = { ...row, label: row.subnet };
      this.setCurrentNode(node);
    },
    filterTree(val) {
      this.$refs.tree.filter(val);
    },
    refresh() {
      const promList = [];

      promList.push(this.querySubnet());
      promList.push(this.querySubnetResources());
  
      Promise.all(promList).then(() => {
        // 当前选中节点，在新树中是否存在
        let nodeOnTheTree = null;

        levelOrderTraversal({
          root: this.tree,
          cb: ({ node }) => {
            const { id } = node;
            const ifFinded = id === this.selectedData.id;

            if (ifFinded) {
              nodeOnTheTree = node;
            }

            return ifFinded;
          },
        });

        // 刷新时判断当前节点是否还在树上
        if (nodeOnTheTree) {
          // 在树上重新设置一下选中
          this.$refs.tree.setCurrentKey(nodeOnTheTree.id);

          // 刷新子组件
          if (this.ifSubnetC) {
            this.$refs.subnetCTabs.reload();
          } else {
            this.$refs.subnetTable.reload();
          }
        } else {
          // 不存在设置第一个节点
          const firstNode = this.tree[0];
          this.setCurrentNode(firstNode);
        }

        if (this.filterText) {
          this.filterTree(this.filterText);
        }
      });
    },
  },
};
