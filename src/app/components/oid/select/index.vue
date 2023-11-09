<template>
  <div class="mib-select-container">
    <hite-input :value="value" @input="inputChange">
      <div class="append-icon" slot="append">
        <svg-icon                             
          icon-class="select"
          style="width: 16px; height: 16px"
          class-name="icon-search"
          @click="openMibDialog"
        />
      </div>
    </hite-input>
    <hite-dialog :visible.sync="mibDialogVisible" title="选择类型" width="500px" top="9vh">
      <div class="dialog-wrapper dialog-form">
        <div class="mib-tree-wrapper">
          <mib-tree @nodeClick="mibClick"></mib-tree>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeMibDialog">取消</el-button>
        <el-button type="primary" @click="confirmSelect">确定</el-button>
      </span>
    </hite-dialog>
  </div>
</template>
<script>
import MibTree from "@/app/components/oid/tree/index.vue"

export default {
  components: {
    MibTree
  },
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
  },
  data() {
    return {
      mibDialogVisible: false,
      clickItem: null,
      selectedItem: null
    }
  },

  created() {
  },
  watch: {
  },
  methods: {
    openMibDialog() {
      this.clickItem = null
      this.mibDialogVisible = true
    },
    confirmSelect() {
      if(this.clickItem == null) {
        this.$message({
          message: '请先选择MIB库',
          type: 'warning'
        });
        return
      }
      this.selectedItem = this.clickItem
      this.$emit("change", this.selectedItem.oid)
      this.mibDialogVisible = false;
    },
    inputChange(v) {
      this.$emit("change", v)
    },
    closeMibDialog() {
      this.mibDialogVisible = false;
    },
    mibClick(data, node) {
      this.clickItem = data
    }
  }
}
</script>

<style lang="scss">
.mib-tree-wrapper {
  height: 400px;
  overflow: auto;
}
</style>
