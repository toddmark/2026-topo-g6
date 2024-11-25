<template>
  <hite-dialog
    class="common-dialog credentail-dialog"
    title="资源凭据"
    width="500px"
    v-bind="$attrs"
    v-on="$listeners"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <hite-form label-width="140px">
        <hite-form-item
          v-for="credentailItem in credentialOptions"
          :label="`${credentailItem.label}访问凭据`"
          :key="credentailItem.value"
        >
          <credential-select
            class="credential-select"
            v-model="credentailItem.credentialName"
            :protocol="credentailItem.value"
            @select="
              (credential) =>
                handleCredentialSelect({ credentailItem, credential })
            "
            :checkboxVisible="checkboxVisible"
            :checkboxValue="
              getCheckboxValue({ protocol: credentailItem.value })
            "
            @checkbox-change="checkboxChange"
          ></credential-select>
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
.dialog-wrapper {
  padding: 16px;
  &::after {
    content: "";
    display: block;
    clear: both;
  }
}
</style>
