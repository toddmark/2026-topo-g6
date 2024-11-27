<template>
  <fragment>
    <hite-dialog
      class="common-dialog scan-port-dialog"
      :visible="visible"
      title="手动扫描"
      width="1000px"
      top="9vh"
      @close="close"
    >
      <div class="dialog-wrapper">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="0"
          ref="form"
        >
          <hite-form-item prop="ports" key="ports">
            <port-table v-model="form.ports"></port-table>
          </hite-form-item>
        </hite-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button type="default" @click="close">关闭</hite-button>
        <hite-button :loading="cfmBtnLoading" @click="confirm"
          >确定</hite-button
        >
      </span>
    </hite-dialog>

    <scan-progress-dialog
      v-if="scanProgressDialogCfg.visible"
      :visible="scanProgressDialogCfg.visible"
      :topics="scanProgressDialogCfg.topics"
      @close="closeScanProgressDialog"
      @updateProgress="updateProgress"
    ></scan-progress-dialog>
  </fragment>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px 32px;
}
::v-deep {
  .el-form-item {
    margin-bottom: 0;
    padding-right: 0 !important;
  }
}
</style>
