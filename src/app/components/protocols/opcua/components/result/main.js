/**
 * OPCUA 协议结果展示组件
 * 负责 OPCUA 客户端连接、节点树展示和变量数据读取
 */

// 工具执行器，用于建立 WebSocket 连接
import ToolExecutor from "@/api/operation/toolExecutor.js";
// 通用工具函数：字符串处理、JSON解析、数组处理
import { getString, tryParse, getArray } from "@/utils/index";
// 树结构后序遍历工具
import { postOrderTraversal } from "@/utils/tree";
// 通用工具类
import utils from "@/utils/utils";
// 获取变量表格行配置
import { getVariableTableRows } from "../../utils/config";
// 获取 OPCUA 参数配置
import { getOpcuaParams } from "../../utils/index";

// 解构获取 UUID 生成函数
const { uuid } = utils;

export default {
  name: "OpcuaResult",
  props: {
    // 配置对象，包含连接参数和工具信息
    config: {
      type: Object,
    },
  },
  data() {
    return {
      loading: true, // 加载状态
      client: null, // WebSocket 客户端实例
      props: {
        // 树组件配置：子节点字段和标签字段
        children: "children",
        label: "displayName",
      },
      currentNode: null, // 当前选中的节点
      treeData: [], // 树形数据
      defaultExpandedKeys: [], // 默认展开的节点键值
      treeLoaded: true, // 树是否已加载
      variableList: [], // 变量列表数据
      variableTableRows: getVariableTableRows(), // 变量表格行配置
    };
  },
  created() {
    // 组件创建时初始化客户端连接
    this.initClient();
  },
  beforeDestroy() {
    // 组件销毁前清理客户端连接
    this.removeClient();
  },
  methods: {
    /**
     * 初始化 WebSocket 客户端连接
     */
    initClient() {
      // 先清理已有连接
      this.removeClient();
      // 创建新的工具执行器实例
      this.client = new ToolExecutor();

      // 执行连接操作
      const { samplingId } = this.config.params;
      const { type } = this.config.tool;

      // 建立 WebSocket 连接并设置回调函数
      this.client.connect({
        samplingId,
        type,
        onOpen: this.onOpen, // 连接打开回调
        onClose: this.onClose, // 连接关闭回调
        onError: this.onError, // 连接错误回调
        onMessage: this.onMessage, // 消息接收回调
      });
    },
    /**
     * 清理客户端连接
     */
    removeClient() {
      if (this.client) {
        try {
          // 断开连接
          this.client.disconnect();
          this.client = null;
        } catch (err) {
          console.log(err);
        }
      }
    },
    /**
     * WebSocket 连接打开回调
     * 发送 OPCUA 连接请求
     */
    onOpen() {
      // 获取 OPCUA 连接参数
      const data = getOpcuaParams({ params: this.config.params });

      // 发送连接指令到服务端
      this.client.send({
        action: "connect",
        ...data,
      });
    },
    /**
     * WebSocket 连接关闭回调
     */
    onClose() {
      this.loading = false;
      // 连接关闭时清理客户端
      this.removeClient();
    },
    /**
     * WebSocket 消息接收回调
     * 处理服务端返回的数据
     * @param {*} data 服务端返回的数据
     */
    onMessage(data) {
      // 将数据转换为字符串
      data = getString(data);

      if (data.indexOf("连接成功") > -1) {
        // OPCUA 连接成功后，首次请求根节点数据
        this.queryNode();
      } else {
        // 尝试解析 JSON 数据
        data = tryParse(data, null, false);

        // 如果当前选择的是变量节点，显示变量数据
        if (this.currentNode && this.currentNode.nodeClass === "Variable") {
          // 添加节点名称用于显示
          data.nodeName = this.currentNode.displayName;
          this.setVariableList({ data });
        } else {
          // 否则更新左侧节点树数据
          this.setTreeData({ data });
        }
      }
    },
    /**
     * WebSocket 连接错误回调
     * @param {Object} param0 错误信息对象
     */
    onError({ content: data }) {
      this.loading = false;
      console.log("onError", data);
    },
    /**
     * 处理节点展开事件
     * @param {Object} data 节点数据
     * @param {Object} node 节点对象
     */
    handleNodeExpand(data, node) {
      console.log("handleNodeExpand", data, node);
      // 将节点ID添加到展开列表中
      this.defaultExpandedKeys.push(data.nodeId);
      // 设置当前选中节点并查询节点数据
      this.setCurrentNodeAndQuery(data);
    },
    /**
     * 处理节点折叠事件
     * @param {Object} data 节点数据
     * @param {Object} node 节点对象
     */
    handleNodeCollapse(data, node) {
      console.log("handleNodeCollapse", data, node);
      // 后序遍历移除所有子节点的展开状态
      postOrderTraversal({
        root: data,
        cb: (...args) => {
          const [{ node }] = args;

          // 从展开列表中移除当前节点ID
          this.defaultExpandedKeys = this.defaultExpandedKeys.filter(
            (key) => key !== node.nodeId
          );
        },
      });

      // 设置当前选中节点并查询节点数据
      this.setCurrentNodeAndQuery(data);
    },
    /**
     * 设置当前选中节点并查询节点数据
     * @param {Object} data 节点数据
     */
    setCurrentNodeAndQuery(data) {
      // 设置当前选中节点
      this.currentNode = data;
      // 查询节点数据
      this.queryNode(data);
    },
    /**
     * 处理节点点击事件
     * @param {Object} data 节点数据
     */
    handleNodeClick(data) {
      // 只有变量节点点击时才查询节点数据，父节点点击时通过handleNodeExpand和handleNodeCollapse处理
      if (data.nodeClass === "Variable") {
        this.setCurrentNodeAndQuery(data);
      }
    },
    /**
     * 查询节点数据
     * @param {Object} args 查询参数
     */
    queryNode(args = {}) {
      const { nodeId, nodeClass } = args;
      // 根据节点类型确定操作类型：变量节点执行读取，其他节点执行浏览
      const action = nodeClass === "Variable" ? "read" : "browser";
      const data = { action };

      // 请求根节点时没有 nodeId
      if (this.__isNotEmpty(nodeId)) {
        data.nodeId = nodeId;
      }

      // 通过 WebSocket 发起请求
      if (this.client) {
        this.client.send(data);
      }
    },
    /**
     * 设置变量列表数据
     * @param {Object} args 参数对象
     */
    setVariableList(args = {}) {
      const { data } = args;
      // 将单个变量数据包装成数组格式
      const variableList = data ? [data] : [];

      this.variableList = variableList;
    },
    /**
     * 设置树形数据
     * @param {Object} param0 包含数据的对象
     */
    setTreeData({ data } = {}) {
      // 将数据包装成数组格式
      const treeData = data ? [data] : [];

      // 后序遍历处理树节点
      postOrderTraversal({
        root: treeData,
        cb: ({ node }) => {
          const children = getArray(node.children);
          const isLeaf = node.nodeClass === "Variable";

          // 为非叶子节点且无子节点的节点添加占位子节点，用于显示展开图标
          if (!isLeaf && children.length === 0) {
            node.children = [
              { displayName: "", nodeId: uuid(), _isFakeNode: true },
            ];
          }
        },
      });

      // 设置加载状态和树数据
      this.loading = false;
      this.treeData = treeData;

      // 重新渲染树组件
      this.treeLoaded = false;
      this.$nextTick(() => {
        this.treeLoaded = true;

        this.$nextTick(() => {
          // 过滤树节点（隐藏占位节点）
          this.$refs.tree.filter();
          // 重新高亮当前选中节点
          if (this.currentNode) {
            this.$refs.tree.setCurrentKey(this.currentNode.nodeId);
          }
        });
      });
    },
    /**
     * 树节点过滤函数
     * @param {*} value 过滤值（未使用）
     * @param {Object} data 节点数据
     * @returns {boolean} 是否显示该节点
     */
    filterNode(value, data) {
      // 过滤掉占位节点，只显示真实节点
      const isNotFake = !data._isFakeNode;
      return isNotFake;
    },
    renderContent(h, { node, data, store }) {
      const { isLeaf } = node;
      return (
        <span class="custom-tree-node">
          {isLeaf
            ? h("svg-icon", { props: { iconClass: "child-node" } })
            : h("svg-icon", { props: { iconClass: "folder" } })}
          <span class="node-label">{node.label}</span>
        </span>
      );
    },
  },
};
