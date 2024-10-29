<template>
  <hite-dialog
    class="common-dialog cloud-chart-dialog"
    :title="title"
    :visible="visible"
    width="800px"
    :append-to-body="false"
    @close="close"
  >
    <div class="dialog-content" v-loading="loading">
      <LineChart
        :resourceType="resourceType"
        :name="name"
        :dateRange="dateRange"
        @startLoading="startLoading"
        @endLoading="endLoading"
      />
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
  padding-top: 16px;
  padding-bottom: 10px;
}

.cloud-chart-dialog {
  ::v-deep {
    .el-dialog {
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      margin: 0px !important;
    }
  }
}
</style>
