<template>
  <div class="basic_info-form-container">
    <server :settingData="settingData" v-if="settingData.resouceGenera === 'Host'"/>
    <network :settingData="settingData" v-else-if="settingData.resouceGenera === 'Network'"/>
    <hite-beeper
      v-if="isBeeper"
      v-show="false"
      type="timer"
      :timeout="settingData.frequency"
      @beep="repaitTable"
    ></hite-beeper>
  </div>
</template>
<script>
import server from "./server.vue"
import network from "./network.vue"

export default {
  name: "formChart",
  components: {
    server,
    network
  },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
    return {
      root: "",
      form: null,
      isBeeper: false,
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {},
  },
};
</script>
<style lang="scss">
.basic_info-form-container {
  width: 900px;
  height: 356px;
  padding-left: 8px;
  padding-right: 8px;
  padding-top: 8px;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  .el-row {
    border: 1px solid var(--static-table-wrapper-border-color);
    border-right: 0 none;
    &:nth-child(n + 2) {
      border-top: 0 none;
    }
  }
  .el-form-item {
    margin: 0;
    .el-form-item__label {
      line-height: 36px;
      padding-left: 11px;
    }
    .el-form-item__content {
      line-height: 36px;
      padding-left: 12px;
      padding-right: 12px;
      border-left: 1px solid var(--static-table-wrapper-border-color);
      border-right: 1px solid var(--static-table-wrapper-border-color);
      > span {
        display: inline-block;
        width: 100%;
        height: 36px;
        line-height: 36px;
        color: var(--basic-font-color);
        text-overflow: ellipsis;
      }
    }
  }
}
</style>
