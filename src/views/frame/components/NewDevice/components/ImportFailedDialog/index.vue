<template>
  <hite-dialog
    class="common-dialog select-topo-dialog"
    :visible="visible"
    :title="title"
    width="1000px"
    top="10vh"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <hite-main-table
        ref="table"
        v-model="tableConfig"
        :page="page"
        @load="loadPage"
      ></hite-main-table>
    </div>
    <span
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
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
