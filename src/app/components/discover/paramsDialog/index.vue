<template>
  <hite-dialog
    class="common-dialog"
    :title="'规则参数'"
    :visible="visible"
    width="1000px"
    height="80%"
    top="10vh"
    @close="close"
  >
    <div class="wrapper">
      <main class="content" style="padding: 12px 1px 1px 1px">
        <discover-form
          :plan="data"
          :hideMap="hideMap"
          :disableMap="disableMap"
          :disabled="disabled"
          :topoLabel="topoLabel"
          :topoName="topoName"
          :mode="mode"
        ></discover-form>
      </main>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.wrapper {
  padding: 2px 12px 2px 12px;
  max-height: 700px;
  overflow: auto;
}
</style>
