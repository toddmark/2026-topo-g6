<template>
  <fragment>
    <scan-tip v-if="showTip" :node="node" />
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
  margin-top: 7px;
}
</style>
