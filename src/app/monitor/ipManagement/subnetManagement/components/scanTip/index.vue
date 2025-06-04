<template>
  <fragment>
    <hite-tip
      v-if="!node.scanning && !node.onScanning"
      key="tipOnCloseAutoScan"
      style="float: left; margin-right: 4px"
    >
      <span>
        <span class="tips" v-if="!node.scanEndTime">提示：当前子网已关闭自动扫描，页面非实时数据</span>
        <span class="tips"
              v-if="node.scanEndTime">提示：当前子网已关闭自动扫描，上次扫描为 {{
            timestampToDate(node.scanEndTime)
          }}</span>
      </span>
    </hite-tip>
    <hite-button
      v-if="!node.onScanning"
      class="manual-scan-btn manual-scanning-btn"
      key="manualScanBtn"
      @click="showScanPortDialog"
    >手动扫描
    </hite-button>
    <hite-button
      v-if="node.onScanning"
      class="manual-scan-btn manual-scanning-btn"
      :disabled="true"
      :loading="true"
    >扫描中
    </hite-button>

    <span class="scan-progress" v-if="node.onScanning">
    <hite-progress
      class="dialog-content-value"
      :stroke-width="22"
      :percentage="node.scanProgress"
      :showAnimation="false"
    ></hite-progress>
</span>
    <scan-port-dialog
      v-if="scanPortDialogCfg.visible"
      :visible="scanPortDialogCfg.visible"
      :subnet="subnet"
      @close="closeScanPortDialog"
      @start="start"
    >
    </scan-port-dialog>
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

.manual-scan-btn {
  height: 32px;
}

.scan-progress {
  width: 400px;
  margin-left: 20px;
  margin-top: 7px
}
</style>
