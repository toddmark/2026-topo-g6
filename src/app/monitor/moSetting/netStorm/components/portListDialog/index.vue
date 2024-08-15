<template>
  <hite-dialog
    title="端口列表"
    class="port-dialog common-dialog"
    :visible.sync="visible"
    width="60%"
    top="6vh"
    @close="close"
  >
    <div class="dialog-content">
      <port-list
        ref="portList"
        :list="list"
        :resourceId="resourceId"
        @add-port="addPort"
        @delete-port="deletePort"
      />
    </div>
    <div
      slot="footer"
      class="dialog-footer"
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
}
</style>
