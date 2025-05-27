<template>
  <el-tree
    :data="data"
    :emptyText="emptyText"
    :renderAfterExpand="renderAfterExpand"
    :node-key="nodeKey"
    :checkStrictly="checkStrictly"
    :defaultExpandAll="defaultExpandAll"
    :expandOnClickNode="expandOnClickNode"
    :checkOnClickNode="checkOnClickNode"
    :checkDescendants="checkDescendants"
    :autoExpandParent="autoExpandParent"
    :defaultCheckedKeys="defaultCheckedKeys"
    :defaultExpandedKeys="defaultExpandedKeys"
    :currentNodeKey="currentNodeKey"
    :renderContent="renderContent"
    :showCheckbox="showCheckbox"
    :draggable="draggable"
    :allowDrag="allowDrag"
    :allowDrop="allowDrop"
    :props="props"
    :lazy="lazy"
    :highlightCurrent="highlightCurrent"
    :load="load"
    :filterNodeMethod="filterNodeMethod"
    :accordion="accordion"
    :indent="indent"
    :iconClass="iconClass"
    ref="tree"
    @node-click="nodeClick"
    @check-change="checkChange"
    @check="check"
    @current-change="currentChange"
    @node-expand="nodeExpand"
    @node-collapse="nodeCollapse"
  >
  </el-tree>
</template>

<script>
  import { preorderTraversal } from "@/utils/tree";

  export default {
    name: 'HiteTree',
    props: {
      data: {
        type: Array
      },
      emptyText: {
        type: String
      },
      renderAfterExpand: {
        type: Boolean,
        default: true
      },
      nodeKey: String,
      checkStrictly: Boolean,
      defaultExpandAll: Boolean,
      expandOnClickNode: {
        type: Boolean,
        default: true
      },
      checkOnClickNode: Boolean,
      checkDescendants: {
        type: Boolean,
        default: false
      },
      autoExpandParent: {
        type: Boolean,
        default: true
      },
      defaultCheckedKeys: Array,
      defaultExpandedKeys: Array,
      currentNodeKey: [String, Number],
      renderContent: Function,
      showCheckbox: {
        type: Boolean,
        default: false
      },
      draggable: {
        type: Boolean,
        default: false
      },
      allowDrag: Function,
      allowDrop: Function,
      props: {
        default() {
          return {
            children: 'children',
            label: 'label',
            disabled: 'disabled'
          };
        }
      },
      lazy: {
        type: Boolean,
        default: false
      },
      highlightCurrent: Boolean,
      load: Function,
      filterNodeMethod: Function,
      accordion: Boolean,
      indent: {
        type: Number,
        default: 18
      },
      iconClass: String,
      useExpandedCache: Boolean,
    },
    data () {
      return {
        expandedMap: new Map(),
      };
    },
    watch: {
      data: {
        handler() {
          this.initExpandedMap();

          if (this.useExpandedCache) {
            this.$nextTick(() => {
              this.changeTreeNodeStatus(this.$refs.tree.store.root)
            });
          }
        },
        immediate: true,
      },
    },
    methods: {
      filter(value) {
        this.$refs.tree.filter(value);
      },
      nodeClick(...args) {
        this.$emit('node-click', ...args);
      },
      checkChange(...args) {
        this.$emit('check-change', ...args);
      },
      check(...args) {
        this.$emit('check', ...args);
      },
      currentChange(...args) {
        this.$emit('current-change', ...args);
      },
      nodeExpand(...args) {
        const [{ id }] = args;
        this.expandedMap.set(id, true);
        this.$emit('node-expand', ...args);
      },
      nodeCollapse(...args) {
        const [{ id }] = args;
        this.expandedMap.set(id, false);
        this.$emit('node-collapse', ...args);
      },
      remove (val) {
        this.$refs.tree.remove(val)
      },
      setCheckedKeys(keys, leafOnly) {
        this.$refs.tree?.setCheckedKeys(keys, leafOnly);
      },
      setChecked(data, checked, deep) {
        this.$refs.tree.setChecked(data, checked, deep);
      },
      setCurrentKey(key) {
        this.$refs.tree.setCurrentKey(key);
      },
      setCurrentNode(node) {
        this.$refs.tree.setCurrentNode(node)
      },
      getCurrentKey() {
        return this.$refs.tree.getCurrentKey();
      },
      getCheckedKeys(...args) {
        return this.$refs.tree.getCheckedKeys(...args);
      },
      getCurrentNode() {
        return this.$refs.tree.getCurrentNode();
      },
      getNode(key) {
        return this.$refs.tree.getNode(key);
      },
      getCheckedNodes(leafOnly, includeHalfChecked) {
        return this.$refs.tree.getCheckedNodes(leafOnly, includeHalfChecked);
      },
      initExpandedMap() {
        preorderTraversal({
          root: this.data,
          cb: ({ node }) => {
            const { id } = node;

            if (!this.expandedMap.has(id) && node.children?.length) {
              this.expandedMap.set(id, true);
            }
          },
        });
      },
      // 改变节点的状态
      changeTreeNodeStatus (node) {
        for (let i = 0; i < node.childNodes.length; i++) {
          const child = node.childNodes[i];
          // 改变节点的自身expanded状态
          child.expanded = this.expandedMap.get(child.data.id);
          // 遍历子节点
          if (child.childNodes.length > 0) {
            this.changeTreeNodeStatus(child)
          }
        }
      }
    }
  };
</script>
