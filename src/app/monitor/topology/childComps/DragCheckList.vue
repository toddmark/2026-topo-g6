<template>
  <el-tree
    ref="dragCheckList"
    :data="listData"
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
    listData: Object,
  },
  data() {
    return {
      tipInfoDefaultCheckedKeys: [],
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
      const wantedMenus = this.tipInfoTreeData.map((item) => ({
        id: item.id,
        label: item.label,
        name: item.name,
        checked: checkedKeys.includes(item.id),
      }));
      this.form.config.tipInfo = wantedMenus;
      this.tipInfoDefaultCheckedKeys = checkedKeys;
      this.$emit("updateNodeInfo", this.form);
    },

    nodeDrop() {
      this.$refs.dragCheckList.setCheckedKeys(this.defaultCheckedKeys);
    },
  },
};
</script>

<style lang="scss" scoped>
</style>
