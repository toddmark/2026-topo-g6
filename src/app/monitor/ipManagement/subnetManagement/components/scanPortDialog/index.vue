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
      <div
        class="dialog-wrapper"
        v-hite-loading-progress="progressCfg.loading"
        :element-progress-loading-text="progressCfg.text"
        :element-progress-loading-attrs="JSON.stringify(progressCfg.progress)"
        :element-progress-loading-text-dot="progressCfg.textDot"
      >
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="0"
          ref="form"
        >
          <hite-form-item prop="ports" key="ports">
            <port-table
              v-model="form.ports"
              :port2Desc="port2Desc"
            ></port-table>
          </hite-form-item>
        </hite-form>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
        v-loading="progressCfg.loading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button type="default" @click="close">关闭</hite-button>
        <hite-button :loading="cfmBtnLoading" @click="confirm"
          >确定</hite-button
        >
      </span>
    </hite-dialog>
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
