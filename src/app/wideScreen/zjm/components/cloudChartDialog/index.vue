<template>
  <hite-dialog
    class="common-dialog cloud-chart-dialog"
    :title="title"
    :visible="visible"
    width="800px"
    :append-to-body="false"
    @close="close"
  >
    <div class="dialog-content">
      <LineChart
        :resourceType="resourceType"
        :name="name"
        :dateRange="dateRange"
      />
    </div>
    <div slot="footer" class="dialog-footer">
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
