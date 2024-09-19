<template>
  <hite-button
    v-if="ifOpenAutoScan"
    class="manual-scan-btn"
    key="manualScanBtn"
    :loading="manualScanLoading"
    @click="manualScan"
    >手动扫描</hite-button
  >
  <hite-tip
    v-else
    key="tipOnCloseAutoScan"
    style="float: left; margin-left: 4px"
  >
    <span
      ><span class="tips">提示：当前子网已关闭自动扫描，页面非实时数据</span
      ><el-button
        class="manual-scan"
        :loading="manualScanLoading"
        @click="manualScan"
        type="text"
        >手动扫描</el-button
      ></span
    >
  </hite-tip>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.tips {
  margin-right: 8px;
}

.manual-scan {
  color: var(--left-menu-item-active-color);
  display: inline-block;
  padding: 0;
  height: 19px !important;
  line-height: 19px;
  float: none !important;
}
</style>
