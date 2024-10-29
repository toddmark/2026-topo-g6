<template>
  <hite-dialog
    class="common-dialog peak-dialog"
    :title="title"
    :visible="visible"
    width="800px"
    :append-to-body="false"
    @close="close"
  >
    <div class="dialog-content" v-loading="loading">
      <hite-static-table ref="table" :value="tableValues" :config="tableConfig">
      </hite-static-table>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
    >
      <hite-button @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-content {
  padding-top: 16px;
  padding-bottom: 10px;
}

.peak-dialog {

}
</style>
