<template>
  <div>
    <hite-dialog
      title="FRU"
      :visible="visible"
      width="1000px"
      @close="close"
    >
      <div class="dialog-wrapper">
        <concerned-indicators
          v-if="visible"
          :params="params"
          :settingData="settingData"
        />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="close">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 10px 26px 10px 26px;
  ::v-deep .chart-body {
    position: relative;
    min-height: 150px;
  }
}
</style>
