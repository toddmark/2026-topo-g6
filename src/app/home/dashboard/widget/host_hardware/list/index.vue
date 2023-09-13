<template>
  <div class="hardware-container">
    <cpu :settingData="settingData" v-if="settingData.hardwareType === 'cpu'"/>
    <memory :settingData="settingData" v-else-if="settingData.hardwareType === 'memory'"/>
    <fan :settingData="settingData" v-else-if="settingData.hardwareType === 'fan'"/>
    <disk :settingData="settingData" v-else-if="settingData.hardwareType === 'disk'"/>
    <power :settingData="settingData" v-else-if="settingData.hardwareType === 'power'"/>
    <temperature :settingData="settingData" v-else-if="settingData.hardwareType === 'temperature'"/>
    
  </div>
</template>
<script>
import cpu from "./cpu.vue"
import memory from "./memory.vue"
import fan from "./fan.vue"
import disk from "./disk.vue"
import power from "./power.vue"
import temperature from "./temperature.vue"

export default {
  name: "formChart",
  components: {
    cpu,
    memory,
    fan,
    disk,
    power,
    temperature,
  },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
    return {
    };
  },
  mounted() {
  },
  methods: {
  },
};
</script>
<style lang="scss">
.hardware-container {
  width: 100%;
  height: 100%;
  padding-left: 16px;
  padding-right: 16px;
  padding-top: 14px;
  padding-bottom: 14px;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--dashboard-chart-bg);
  .hardware-list {
    .hardware-row {
      border-bottom: 1px solid var(--static-table-wrapper-border-color);
      padding-top: 10px;
      padding-bottom: 10px;
      &::after {
        visibility: hidden;
        display: block;
        font-size: 0;
        content: " ";
        clear: both;
        height: 0;
      }
      .hardware-item {
        float: left;
        width: 50%;
        min-height: 86px;
        padding-left: 52px;
        padding-right: 13px;
        overflow: hidden;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        .hardware-icon {
          width: 64px;
          height: 64px;
        }
        .hardware-info {
          flex: 1;
          padding-left: 33px;
          overflow: hidden;
          .hardware-info-item {
            display: flex;
            justify-content: flex-start;
            align-items: center;
            >span {
              display: inline-block;
              height: 26px;
              font-size: 14px;
              font-weight: 500;
              color: var(--basic-font-color);
              line-height: 26px;
            }
            .info-text {
              flex: 1;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
          }
        }
      }
    }
  }
}
</style>
