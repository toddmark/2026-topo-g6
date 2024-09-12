<template>
  <hite-dialog
    class="common-dialog"
    title="IP扫描"
    :visible="visible"
    width="400px"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <hite-form
        :model="form"
        :rules="rules"
        label-position="right"
        label-width="70px"
        ref="form"
        class="dialog-form"
      >
        <hite-row>
          <hite-form-item label="IP扫描" prop="enable" key="enable">
            <hite-switch
              v-model="form.enable"
              :active-value="true"
              :inactive-value="false"
              active-text="启用"
              inactive-text="停用"
            >
            </hite-switch>
          </hite-form-item>
        </hite-row>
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
      <hite-button :loading="cfmBtnLoading" @click="confirm">保存</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>
