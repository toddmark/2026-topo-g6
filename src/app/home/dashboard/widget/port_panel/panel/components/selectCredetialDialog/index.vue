<template>
  <hite-dialog
    class="common-dialog select-credentail-dialog"
    title="选择凭据"
    width="400px"
    v-bind="$attrs"
    v-on="$listeners"
  >
    <div class="dialog-wrapper">
      <hite-form label-width="100px">
        <hite-form-item label="访问凭据">
          <hite-radio-group v-model="credentialName" :options="options" />
        </hite-form-item>
      </hite-form>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px;
  &::after {
    content: "";
    display: block;
    clear: both;
  }
}
</style>
