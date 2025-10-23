<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="500px"
    top="10vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <hite-input v-model="data.portAlias" />
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button key="close" type="default" @click="close">关闭</hite-button>
      <hite-button key="confirm" @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px;
}
</style>
