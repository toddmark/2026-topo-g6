<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="560px"
    height="336px"
    destroy-on-close
    @close="close"
  >
    <div class="dialog-wrapper dialog-form" v-loading="loading">
      <span>{{ token }}</span>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button @click="copyToken">复制TOKEN</hite-button>
      <hite-button type="default" @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped></style>
