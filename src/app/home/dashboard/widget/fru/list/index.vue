<template>
  <div class="fru-container">
    <div class="fru-list" v-if="form && form.length > 0">
      <layout
        :fruClassList="form"
        :settingData="settingData"
        :columnsNumber="settingData.layout"
      />
    </div>
    <no-data v-else-if="isBeeper"></no-data>
    <hite-beeper
      v-if="isBeeper && this.settingData.frequency != -1"
      type="timer"
      :timeout="settingData.frequency"
      @beep="repaintChart"
    ></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss">
.fru-container {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--dashboard-chart-bg);
  .fru-list {
    width: 100%;
    height: 100%;
    min-width: 440px;
  }
}
</style>
