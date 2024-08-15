<template>
  <hite-dialog
    title="增加资源"
    class="add-resource-dialog common-dialog"
    :visible.sync="visible"
    width="60%"
    top="6vh"
    @close="close"
  >
    <div class="dialog-content" v-loading="loading">
      <resource-list
        v-if="visible"
        :multiple="true"
        meta="switch"
        :selected="selected"
        ignore=""
        @selectionChange="selectionChange"
      />
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button
        :loading="addSwitchAndPortsBtnLoading"
        @click="addSwitchAndPorts"
        >添加交换机和互联端口</hite-button
      >
      <hite-button :loading="addSwitchBtnLoading" @click="addSwitch"
        >添加交换机</hite-button
      >
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-content {
  padding: 16px;
}
</style>
