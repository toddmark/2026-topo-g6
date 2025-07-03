<template>
  <hite-dialog
    class="common-dialog"
    :visible="visible"
    title="类型"
    width="500px"
    top="9vh"
    @close="close"
  >
    <div class="dialog-wrapper dialog-form">
      <div class="mib-tree-wrapper">
        <mib-tree @nodeClick="handleNodeClick"></mib-tree>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button @click="confirm">确定</hite-button>
    </span>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>

</style>
