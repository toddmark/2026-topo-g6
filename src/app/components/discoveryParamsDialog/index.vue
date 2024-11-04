<template>
  <hite-dialog
    class="common-dialog"
    :title="'规则参数'"
    :visible="visible"
    width="1000px"
    height="80%"
    @close="close"
  >
    <div style="padding: 2px 12px 2px 12px">
      <main class="content" style="padding: 12px 1px 1px 1px">
        <plan-info :params="data"></plan-info>
      </main>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>

</style>
