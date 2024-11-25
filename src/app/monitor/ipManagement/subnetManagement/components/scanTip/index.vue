<template>
  <fragment>
    <hite-tip
      v-if="!ifOpenAutoScan"
      key="tipOnCloseAutoScan"
      style="float: left; margin-left: 4px; margin-right: 4px"
    >
      <span
        ><span class="tips"
          >提示：当前子网已关闭自动扫描，页面非实时数据</span
        ></span
      >
    </hite-tip>
    <hite-button
      class="manual-scan-btn"
      key="manualScanBtn"
      :loading="manualScanLoading"
      @click="manualScan"
      >手动扫描</hite-button
    >
    <scan-progress-dialog
      v-if="scanProgressDialogCfg.visible"
      :visible="scanProgressDialogCfg.visible"
      :topics="scanProgressDialogCfg.topics"
      @close="closeScanDialog"
      @updateProgress="updateProgress"
    ></scan-progress-dialog>
  </fragment>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.manual-scan {
  color: var(--left-menu-item-active-color);
  display: inline-block;
  padding: 0;
  height: 19px !important;
  line-height: 19px;
  float: none !important;
}
</style>
