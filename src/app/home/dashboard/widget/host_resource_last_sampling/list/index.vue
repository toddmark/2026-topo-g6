<template>
  <div class="last_sampling-container">
    <disk :settingData="settingData" v-if="settingData.hardwareType === 'disk'" @isBusy="isBusy"/>
    <memory :settingData="settingData" v-else-if="settingData.hardwareType === 'memory'" @isBusy="isBusy"/>
    <port :settingData="settingData" v-else-if="settingData.hardwareType === 'port'" @isBusy="isBusy"/>
  </div>
</template>
<script>
import disk from "./disk.vue"
import memory from "./memory.vue"
import port from "./port.vue"

export default {
  name: "formChart",
  components: {
    disk,
    memory,
    port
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
.last_sampling-container {
  width: 100%;
  // min-width: 470px;
  height: 100%;
  padding-top: 22px;
  padding-bottom: 22px;
  padding-left: 32px;
  padding-right: 32px;
  overflow-y: auto;
  overflow-x: visible;
  background: var(--dashboard-chart-bg);
  position: relative;
  .hardware-body {
    .hardware-list {
      .hardware-row {
        height: 120px;
        padding-left: 30px;
        padding-right: 26px;
        padding-top: 10px;
        padding-bottom: 12px;
        border-radius: 4px;
        margin: 0 auto;
        background: var(--host_resource_last_sampling-hardware-row-bg);
        overflow: hidden;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        &:nth-child(n + 2) {
          margin-top: 16px;
        }
        .hardware-icon {
          width: 64px;
          height: 64px;
        }
        .hardware-info {
          flex: 1;
          padding-left: 20px;
          overflow: hidden;
          .hardware-info-row {
            display: flex;
            align-items: center;
          }
          .hardware-info-item {
            flex: 1;
            overflow: hidden;
            display: flex;
            justify-content: flex-start;
            align-items: center;
            &:nth-child(n + 2) {
              margin-left: 10px;
            }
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
            .info-title-icon {
              width: 40px;
              height: 40px;
              background: #EAECEF;
              border-radius: 4px 4px 4px 4px;
            }
            .info-text-area {
              flex: 1;
              overflow: hidden;
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              flex-direction: column;
              padding-left: 8px;
              .info-text-area-text {
                width: 100%;
                height: 24px;
                font-size: 16px;
                font-weight: 600;
                color: #1377BE;
                line-height: 24px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
              }
              .info-text-area-title {
                height: 22px;
                font-size: 14px;
                font-weight: 400;
                color: var(--pagination-color);
                line-height: 22px;
                opacity: 0.6;
              }
            }
          }
        }
      }
    }
    &.disk {
      .hardware-list {
        min-width: 440px;
      }
    }
    &.port {
      .hardware-list {
        min-width: 400px;
      }
    }
  }
}
</style>
