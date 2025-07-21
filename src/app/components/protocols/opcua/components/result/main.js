import ToolExecutor from "@/api/operation/toolExecutor.js";
import { getString, tryParse, getArray } from "@/utils/index";
import { postOrderTraversal } from "@/utils/tree";
import utils from "@/utils/utils";
import { getVariableTableRows } from "../../utils/config";
import { getOpcuaParams } from "../../utils/index";

const { uuid } = utils;

export default {
  name: "OpcuaResult",
  props: {
    config: {
      type: Object,
    },
  },
  data() {
    return {
      loading: true,
      client: null,
      props: {
        children: "children",
        label: "displayName",
      },
      currentNode: null,
      treeData: [],
      defaultExpandedKeys: [],
      treeLoaded: true,
      variableList: [],
      variableTableRows: getVariableTableRows(),
    };
  },
  created() {
    this.initClient();
  },
  beforeDestroy() {
    this.removeClient();
  },
  methods: {
    initClient() {
      this.removeClient();
      this.client = new ToolExecutor();

      //执行连接操作
      const { samplingId } = this.config.params;
      const { type } = this.config.tool;

      this.client.connect({
        samplingId,
        type,
        onOpen: this.onOpen,
        onClose: this.onClose,
        onError: this.onError,
        onMessage: this.onMessage,
      });
    },
    removeClient() {
      if (this.client) {
        try {
          this.client.disconnect();
          this.client = null;
        } catch (err) {
          console.log(err);
        }
      }
    },
    onOpen() {
      const data = getOpcuaParams({ params: this.config.params });

      this.client.send({
        action: "connect",
        ...data,
      });
    },
    onClose() {
      this.loading = false;
      // 连接关闭回调
      this.removeClient();
    },
    onMessage(data) {
      data = getString(data);

      if (data.indexOf("连接成功") > -1) {
        // 首测请求数据
        this.queryNode();
      } else {
        data = tryParse(data, null, false);

        // 如果当前选择节点时属性节点
        if (this.currentNode && this.currentNode.nodeClass === "Variable") {
          // 显示当前节点名称
          data.nodeName = this.currentNode.displayName;
          this.setVariableList({ data });
        } else {
          // 设置左侧节点树
          this.setTreeData({ data });
        }
      }
    },
    onError({ content: data }) {
      this.loading = false;
      console.log("onError", data);
    },
    handleNodeExpand(data, node) {
      console.log("handleNodeExpand", data, node);
      this.defaultExpandedKeys.push(data.nodeId);
      this.handleNodeClick(data);
    },
    handleNodeCollapse(data, node) {
      console.log("handleNodeCollapse", data, node);
      postOrderTraversal({
        root: data,
        cb: (...args) => {
          const [{ node }] = args;

          this.defaultExpandedKeys = this.defaultExpandedKeys.filter(
            (key) => key !== node.nodeId
          );
        },
      });

      this.handleNodeClick(data);
    },
    handleNodeClick(data) {
      this.currentNode = data;
      this.queryNode(data);
    },
    queryNode(args = {}) {
      const { nodeId, nodeClass } = args;
      const action = nodeClass === "Variable" ? "read" : "browser";
      const data = { action };

      // 请求根节点时没有nodeId
      if (this.__isNotEmpty(nodeId)) {
        data.nodeId = nodeId;
      }

      // 发起请求
      if (this.client) {
        this.client.send(data);
      }
    },
    setVariableList(args = {}) {
      const { data } = args;
      const variableList = data ? [data] : [];

      this.variableList = variableList;
    },
    setTreeData({ data } = {}) {
      const treeData = data ? [data] : [];

      postOrderTraversal({
        root: treeData,
        cb: ({ node }) => {
          const children = getArray(node.children);
          const isLeaf = node.nodeClass === "Variable";

          if (!isLeaf && children.length === 0) {
            node.children = [
              { displayName: "", nodeId: uuid(), _isFakeNode: true },
            ];
          }
        },
      });

      this.loading = false;
      this.treeData = treeData;

      this.treeLoaded = false;
      this.$nextTick(() => {
        this.treeLoaded = true;

        this.$nextTick(() => {
          this.$refs.tree.filter();
          // currentNode 重新高亮
          if (this.currentNode) {
            this.$refs.tree.setCurrentKey(this.currentNode.nodeId);
          }
        });
      });
    },
    filterNode(value, data) {
      const isNotFake = !data._isFakeNode;
      return isNotFake;
    },
  },
};
