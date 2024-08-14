<template>
  <hite-dialog
    title="增加端口"
    class="add-port-dialog common-dialog"
    :visible.sync="visible"
    width="60%"
    top="6vh"
    @close="close"
  >
    <div class="dialog-content" v-loading="loading">
      <hite-static-table
        ref="portTable"
        :config="portTableConfig"
        :value="list"
        no-hover
      ></hite-static-table>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-content {
  padding: 16px;
  height: 500px;
}
</style>
