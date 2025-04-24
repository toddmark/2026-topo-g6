<template>
  <div class="dev-btn">
    <div class="review-original-text" @click="openFruTableDialog">原文</div>
    <fru-table-dialog
      v-if="fruTableDialogCfg.visible"
      ref="fruTableDialog"
      :visible="fruTableDialogCfg.visible"
      :resourceId="fruTableDialogCfg.resourceId"
      @close="closeFruTableDialog"
    />
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dev-btn {
  padding-top: 12px;
  padding-left: 16px;
  line-height: 22px;
}
.review-original-text {
  color: var(--el-tree-node__content-active-color);
  cursor: pointer;
}
</style>
