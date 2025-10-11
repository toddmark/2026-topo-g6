import { copySampleArray, getArray } from "@/utils/index";
import { findNodeByLevelOrder, getFirstLeafNode } from "@/utils/tree";
import { getFilterTreeData, updateTree } from "./utils/index";
import { queryTree } from "./utils/request";

export default {
  name: "ResourceCountTree",
  props: {
    nodeClick: {
      type: Function,
    },
    root: {
      require: false,
      default: "Resource",
    },
    ignore: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      filterText: "",
      hideZeroLeafNode: true,
      treeProps: {
        children: "children",
        label: (data) => {
          return `${data.label} (${data.count})`;
        },
      },
      originalTreeData: [], // 原始节点数据
      treeData: [], // 展示节点数据
      currentData: null, // 当前选中的节点数据
    };
  },
  computed: {
    searchIconColor() {
      return this.$$theme == "dark" ? "#FFFFFF" : "#8C8C8C";
    },
    actionBtnIconColor() {
      return this.$$theme == "dark" ? "#C7D0E5" : "#39ADFF";
    },
    actionBtnTitle() {
      return this.hideZeroLeafNode ? "隐藏无数据节点" : "所有";
    },
    actionBtnIcon() {
      return this.hideZeroLeafNode ? "&#xe6e7;" : "&#xe6e6;";
    },
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  async created() {
    // 先查询树数据
    await this.queryTree();
    // 设置树数据
    this.initTreeData();

    // 获取第一个叶子节点
    const firstAbstractionNode = this.getFirstLeafNode();

    if (firstAbstractionNode) {
      this.$emit("getFirstAbstractionNode", firstAbstractionNode);
    }
  },
  methods: {
    // 切换隐藏无数据节点
    showSwitchChange() {
      this.hideZeroLeafNode = !this.hideZeroLeafNode;
      // 刷新树数据
      this.refreshTreeData();
    },
    // 查询树数据
    async queryTree() {
      const { success, data, message } = await queryTree();

      if (success) {
        // 设置原始树数据
        this.originalTreeData = getArray(data[0]?.children);
      } else {
        this.$errorTip(message);
      }
    },
    // 获取过滤后的树数据
    getFilteredTreeData() {
      const { ignore } = this;
      const treeData = getFilterTreeData({
        root: copySampleArray(this.originalTreeData),
        hideZeroLeafNode: this.hideZeroLeafNode,
        ignore,
        vm: this,
      });

      return treeData;
    },
    // 初始化树数据
    initTreeData() {
      this.treeData = this.getFilteredTreeData();
    },
    // 刷新树数据
    refreshTreeData() {
      // 获取过滤后的树数据
      const filteredTreeData = this.getFilteredTreeData();

      // 更新树数据
      updateTree({
        oldTree: this.treeData,
        newTree: filteredTreeData,
      });

      this.$nextTick(() => {
        // 设置当前选中的节点
        this.setCurrentData(this.currentData?.name);
      });
    },
    // 重新加载树数据
    async reload() {
      // 查询树数据，刷新originalTreeData
      await this.queryTree();
      // 刷新treeData
      this.refreshTreeData();
    },
    // 获取第一个叶子节点
    getFirstLeafNode() {
      return getFirstLeafNode({ root: this.treeData });
    },
    // 设置当前选中的节点
    setCurrentData(key) {
      this.setCurrentKey(key);
      this.handleNodeClick(this.currentData);
    },
    setCurrentKey(key) {
      let targetNode = null;

      if (key) {
        // 通过key找到节点
        targetNode = findNodeByLevelOrder({
          root: this.treeData,
          condition: ({ node }) => node.name === key,
        });
      }

      // 如果没有找到节点，设置第一个叶子节点
      if (!targetNode) {
        targetNode = this.getFirstLeafNode();
      }

      this.currentData = targetNode;
      this.$refs.tree.setCurrentKey(this.currentData?.name);
    },
    // 处理节点点击事件
    handleNodeClick(data) {
      this.currentData = data;

      if (typeof this.nodeClick === "function") {
        this.nodeClick(data);
      }
    },
  },
};
