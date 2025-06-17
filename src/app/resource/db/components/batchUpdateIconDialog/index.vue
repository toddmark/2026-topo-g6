<template>
  <hite-dialog
    class="common-dialog batch-update-icon-dialog"
    :title="computedTitle"
    :visible="visible"
    width="420px"
    top="28vh"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <hite-form
        label-width="138px"
        :model="form"
        :rules="rules"
        ref="form"
        class="dialog-form"
      >
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="图标" prop="icon">
              <div class="avater">
                <img-setting
                  v-model="form.icon"
                  :acceptList="acceptList"
                  :auto-commit="true"
                  :category="iconCategory"
                >
                  <template #blank>
                    <svg-icon
                      :icon-class="noImageIconClass"
                      style="
                        transform: rotate(45deg);
                        width: 40px;
                        height: 40px;
                      "
                    ></svg-icon>
                  </template>
                </img-setting>
              </div>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
    </div>
    <span
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="confirm">确定</hite-button>
    </span></hite-dialog
  >
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.batch-update-icon-dialog {
  .dialog-wrapper {
    padding: 8px 16px;
  }
}

.dialog-form {
  padding-left: 0;
  padding-top: 10px;
}
</style>
