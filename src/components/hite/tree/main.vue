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
  >
  </el-tree>
</template>

<script>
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
      iconClass: String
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
        this.$emit('node-expand', ...args);
      },
      remove (val) {
        this.$refs.tree.remove(val)
      },
      setCheckedKeys(keys, leafOnly) {
        this.$refs.tree.setCheckedKeys(keys, leafOnly);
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
      }
    }
  };
</script>