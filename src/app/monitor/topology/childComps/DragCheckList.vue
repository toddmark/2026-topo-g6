<template>
  <el-tree
    ref="dragCheckList"
    :data="treeData"
    show-checkbox
    default-expand-all
    draggable
    :allow-drop="allowDrop"
    @check="check"
    @node-drop="nodeDrop"
    node-key="id"
    :default-checked-keys="defaultCheckedKeys"
  >
    <span class="custom-tree-node" slot-scope="{ node, data }">
      <span>{{ node.label }}</span>
      <span class="custom-tree-node-icon">
        <svg-icon icon-class="three-dot" style="width: 16px; height: 16px" />
      </span>
    </span>
  </el-tree>
</template>

<script>
export default {
  name: "HportalDragCheckList",
  props: {
    listData: Array,
  },
  data() {
    return {
      defaultCheckedKeys: [],
      treeData: this.listData,
    };
  },

  mounted() {},

  methods: {
    allowDrop(draggingNode, dropNode, type) {
      if (type === "inner") {
        return false;
      }
      return true;
    },

    check(data, { checkedNodes, checkedKeys }) {
      const wantedMenus = this.listData.map((item) => ({
        id: item.id,
        label: item.label,
        name: item.name,
        checked: checkedKeys.includes(item.id),
      }));
      this.treeData = wantedMenus;
      this.defaultCheckedKeys = checkedKeys;
      this.$emit("check", this.treeData);
    },

    nodeDrop() {
      this.$refs.dragCheckList.setCheckedKeys(this.defaultCheckedKeys);
    },

    setCheckedKeys(updateList) {
      if (updateList.length > 0) {
        this.defaultCheckedKeys = updateList
          .filter((item) => item.checked)
          .map((item) => item.id);
        this.treeData = updateList;
        console.log("!", this.treeData, this.listData);
      } else {
        this.defaultCheckedKeys = [];
        // 注意 el-tree 的default checked keys 刷新时机
        this.$refs.dragCheckList?.setCheckedKeys([]);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.custom-tree-node-icon {
  position: absolute;
  left: 0;
  top: 4px;
}
</style>
