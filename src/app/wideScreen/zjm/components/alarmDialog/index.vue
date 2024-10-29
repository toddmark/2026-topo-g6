<template>
  <hite-dialog
    class="common-dialog alarm-dialog"
    :title="title"
    :visible="visible"
    width="1000px"
    :append-to-body="false"
    @close="close"
  >
    <div class="dialog-content" v-loading="loading">
      <hite-static-table ref="table" :value="tableValues" :config="tableConfig">
      </hite-static-table>
      <hite-beeper type="timer" :timeout="1" @beep="refreshDuration"></hite-beeper>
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

.alarm-dialog {

}
</style>
