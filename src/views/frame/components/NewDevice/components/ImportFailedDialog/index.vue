<template>
  <hite-dialog
    class="common-dialog select-topo-dialog"
    :visible="visible"
    title="入库"
    width="1000px"
    top="6vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <hite-static-table
        ref="table"
        :config="tableConfig"
        :value="list"
      ></hite-static-table>
    </div>
    <span slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">关闭</hite-button>
    </span>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px 24px 11px;
  overflow: auto;
}
</style>
