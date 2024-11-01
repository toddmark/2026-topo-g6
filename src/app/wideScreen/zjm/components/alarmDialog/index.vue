<template>
  <hite-dialog
    class="common-dialog alarm-dialog"
    :title="title"
    :visible="visible"
    width="1100px"
    top="10vh"
    :append-to-body="false"
    @close="close"
  >
    <div class="dialog-content" v-loading="loading">
      <hite-main-table
        ref="table"
        :page="tableValues"
        :config="tableConfig"
        :searchBar="false"
        :immediate="false"
        @load="loadPage"
      >
      </hite-main-table>
      <hite-beeper type="timer" :timeout="1" @beep="refreshDuration"></hite-beeper>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-content {
  padding: 16px;
}
</style>
