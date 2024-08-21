<template>
  <div class="hardware-container">
    <cpu :settingData="settingData" v-if="settingData.hardwareType === 'cpu'" @isBusy="isBusy"/>
    <disk :settingData="settingData" v-if="settingData.hardwareType === 'disk'" @isBusy="isBusy"/>
    <memory :settingData="settingData" v-else-if="settingData.hardwareType === 'memory'" @isBusy="isBusy"/>
    <fan :settingData="settingData" v-else-if="settingData.hardwareType === 'fan'" @isBusy="isBusy"/>
    <power :settingData="settingData" v-else-if="settingData.hardwareType === 'power'" @isBusy="isBusy"/>
    <temperature :settingData="settingData" v-else-if="settingData.hardwareType === 'temperature'" @isBusy="isBusy"/>
  </div>
</template>
<script>
import cpu from "./cpu.vue"
import disk from "./disk.vue"
import memory from "./memory.vue"
import fan from "./fan.vue"
import power from "./power.vue"
import temperature from "./temperature.vue"

export default {
  name: "formChart",
  components: {
    cpu,
    disk,
    memory,
    fan,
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
    isBusy(val) {
      this.$emit('isBusy', val)
    }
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
  overflow-x: visible;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  position: relative;
  .hardware-body {
    .hardware-list {
      min-width: 440px;
      .hardware-row {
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
        &:nth-child(n + 2) {
          border-top: 1px solid var(--static-table-wrapper-border-color);
        }
        .hardware-item {
          float: left;
          width: 50%;
          min-height: 86px;
          padding-left: 30px;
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
            padding-left: 20px;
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
              .info-title {
                white-space: nowrap;
              }
              .info-text {
                flex: 1;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                &.normal {
                  color: #339F28;
                }
                &.exception {
                  color: #EC3F3F;
                }
                &.uninstalled {
                  color: #489CFF;
                }
                &.unknown {
                  color: #D9D9D9;
                }
                &.lowtrap {
                  color: #489CFF;
                }
                &.hightrap {
                  color: #EC3F3F;
                }
              }
            }
          }
        }
      }
    }
  }
}
</style>
