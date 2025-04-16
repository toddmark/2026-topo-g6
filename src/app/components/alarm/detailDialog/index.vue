<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="1300px"
    top="10vh"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <alarm-detail-form
        :id="id"
        :hideMap="hideMap"
        :isShowBtns="false"
        @start-loading="startLoading"
        @stop-loading="stopLoading"
      />
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button key="close" type="default" @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px;
  height: 650px;
  overflow-y: auto;
  ::v-deep {
    .el-collapse-item__content .content {
      padding-top: 15px;
      overflow: hidden;
    }
  }
}
</style>
