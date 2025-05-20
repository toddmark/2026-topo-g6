<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="1000px"
    height="80%"
    :append-to-body="false"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <monitor-status-table
        ref="statusTable"
        :ip="ip"
        :defaultSource="defaultSource"
        @loading-change="loadingChange"
      />
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px 16px 11px;
  ::v-deep {
    .main-table-container {
      border: none;
    }
  }
}
</style>
