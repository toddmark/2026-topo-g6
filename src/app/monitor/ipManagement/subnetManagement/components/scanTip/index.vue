<template>
  <fragment>
    <hite-tip
      v-if="!node.scanning && !node.onScanning"
      key="tipOnCloseAutoScan"
      style="float: left; margin-right: 4px"
    >
      <span>
        <span class="tips" v-if="!node.scanEndTime"
          >提示：当前子网已关闭自动扫描，页面非实时数据</span
        >
        <span class="tips" v-if="node.scanEndTime"
          >提示：当前子网已关闭自动扫描，上次扫描为
          {{ timestampToDate(node.scanEndTime) }}</span
        >
      </span>
    </hite-tip>
  </fragment>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>
