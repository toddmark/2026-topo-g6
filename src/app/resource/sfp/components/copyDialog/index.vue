<template>
  <hite-dialog
    class="common-dialog copy-dialog"
    :title="title"
    :visible="visible"
    width="500px"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <hite-form
        :model="form"
        :rules="rules"
        label-position="right"
        label-width="80px"
        ref="form"
        class="dialog-form leave-message-entry-form"
      >
        <hite-form-item label="型号" prop="model">
          <hite-input v-model="form.model" placeholder="请输入" />
        </hite-form-item>
        <hite-form-item label="厂商" prop="manufacturer">
          <hite-input v-model="form.manufacturer" placeholder="请输入" />
        </hite-form-item>
      </hite-form>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.copy-dialog {
  ::v-deep {
    .el-dialog__title {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      padding-right: 10px;
    }
  }
}
</style>
