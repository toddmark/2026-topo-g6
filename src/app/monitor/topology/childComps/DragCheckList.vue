<template>
  <div class="drag-check-list">
    <div v-if="disabled" class="disabled"></div>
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
      class="drag-check-list"
    >
      <span class="custom-tree-node" slot-scope="{ node, data }">
        <span class="custom-tree-node-icon left">
          <svg-icon icon-class="three-dot" style="width: 16px; height: 16px" />
        </span>
        <span v-if="data.type ==='tool'">常用工具/</span>
        <span>{{ node.label }}</span>
        <span class="custom-tree-node-icon right">
          <svg-icon icon-class="three-dot" style="width: 16px; height: 16px" />
        </span>
      </span>
    </el-tree>
  </div>
</template>

<script>
export default {
  name: "HportalDragCheckList",
  props: {
    listData: Array,
    disabled: {
      type: Boolean,
      value: false,
    }
  },
  data() {
    return {
      defaultCheckedKeys: [],
      treeData: this.listData,
    };
  },

  watch: {
    listData(newVal) {
      this.treeData = newVal;
    },
  },

  mounted() {},

  methods: {
    allowDrop(draggingNode, dropNode, type) {
      if (type === "inner") {
        return false;
      }
      if (draggingNode.data.type === "tool" && dropNode.data.type !== "tool") {
        return false;
      }
      return true;
    },

    check(data, { checkedNodes, checkedKeys }) {
      // const wantedMenus = this.listData.map((item) => ({
      //   id: item.id,
      //   label: item.label,
      //   name: item.name,
      //   checked: checkedKeys.includes(item.id),
      // }));
      // this.treeData = wantedMenus;
      this.defaultCheckedKeys = checkedKeys;
      const choosenId = checkedNodes.map((item) => item.id);
      this.treeData.map((item) => {
        if (choosenId.includes(item.id)) {
          item.checked = true;
        } else {
          item.checked = false;
        }
        return item;
      });
      // console.log("🚀 ~ check ~ treeData:", this.treeData)
      this.$emit("check", this.treeData);
    },

    nodeDrop() {
      this.$refs.dragCheckList.setCheckedKeys(this.defaultCheckedKeys);
      this.$emit("check", this.treeData);
    },

    setCheckedKeys(updateList) {
      if (updateList.length > 0) {
        this.defaultCheckedKeys = updateList
          .filter((item) => item.checked)
          .map((item) => item.id);
        this.treeData = updateList;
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
.custom-tree-node {
  .left {
    left: 0;
  }
  .right {
    right: 0;
  }
}
.custom-tree-node-icon {
  position: absolute;
  top: 2px;
}
.drag-check-list {
  ::v-deep .el-tree-node {
    border: 1px solid var(--basic-border-color);
    margin-bottom: 2px;
    // height: 24px;
    // line-height: 24px;
  }
  ::v-deep .el-tree-node__content {
    height: 24px;
  }
  ::v-deep .el-tree-node__content > .el-tree-node__expand-icon {
    padding-left: 0;
    padding-right: 3px;
  }
}
.drag-check-list {
  position: relative;
  .disabled {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    z-index: 9;
    cursor: not-allowed;
    opacity: 0.7;
    background: var(--basic-bg-color);
  }
}
</style>
