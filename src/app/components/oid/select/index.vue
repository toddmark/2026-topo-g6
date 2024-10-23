<template>
  <div class="mib-select-container">
    <hite-input :value="value" @input="inputChange">
      <div class="append-icon" slot="append">
        <i class="iconfont" style="font-size: 16px; color: #39ADFF;" @click="openMibDialog">&#xe693;</i>
      </div>
    </hite-input>
    <hite-dialog class="common-dialog" :visible.sync="mibDialogVisible" title="类型" width="500px" top="9vh" @close="closeMibDialog">
      <div class="dialog-wrapper dialog-form">
        <div class="mib-tree-wrapper">
          <mib-tree @nodeClick="mibClick"></mib-tree>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button  type="default" @click="closeMibDialog">取消</hite-button>
        <hite-button @click="confirmSelect">确定</hite-button>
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
<style lang="scss" scoped>
::v-deep {
  .el-input .el-input-group__append {
    background: transparent;
  }
}
</style>
