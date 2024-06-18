<template>
  <div>
    <hite-dialog
      title="清理已删除资源"
      :visible.sync="dialogVisible"
      width="50%"
      @close="dialogVisible = false"
    >
      <div class="clean-nodes-content">
        <el-checkbox
          v-model="checkAll"
          @change="handleCheckAllChange"
          :indeterminate="indeterminate"
          >全选</el-checkbox
        >
        <div class="checkbox-content">
          <el-checkbox-group
            v-model="checkedNodes"
            @change="handleCheckedChange"
          >
            <el-checkbox
              class="check-item"
              v-for="node in nodes"
              :label="node.id"
              :key="node.id"
              >{{ node.ip || node.resourceClass }}</el-checkbox
            >
          </el-checkbox-group>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button @click="dialogVisible = false" type="plain"
          >取消</hite-button
        >
        <hite-button @click="confirm">确认</hite-button>
      </span>
    </hite-dialog>
  </div>
</template>

<script>
export default {
  name: "CleanDeleted",
  props: {
    deletedNodes: Array,
  },

  data() {
    return {
      dialogVisible: false,
      checkAll: true,
      checkedNodes: [""],
      nodes: [""],
      indeterminate: false,
    };
  },

  watch: {
    deletedNodes(newVal) {
      this.nodes = newVal;
      this.checkedNodes = newVal.map((item) => item.id);
    },

    checkedNodes(newVal) {
      if (newVal.length < this.nodes.length) {
        this.checkAll = false;
      }
      if (newVal.length === this.nodes.length) {
        this.checkAll = true;
      }
      this.indeterminate =
        newVal.length > 0 && newVal.length < this.nodes.length;
    },
  },

  mounted() {},

  methods: {
    handleCheckAllChange(val) {
      if (val) {
        this.checkedNodes = this.deletedNodes.map((item) => item.id);
      } else {
        this.checkedNodes = [];
      }
    },
    handleCheckedChange() {},
    confirm() {
      this.dialogVisible = false;
      this.$emit("batchDelete", this.checkedNodes);
    },
  },
};
</script>

<style lang="scss" scoped>
.clean-nodes-content {
  padding: 20px;
}
.check-item {
  width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.checkbox-content {
  height: 400px;
  overflow: auto;
}
</style>
