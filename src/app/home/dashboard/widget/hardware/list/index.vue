<template>
  <div class="hardware-container">
    <cpu :settingData="settingData" v-if="settingData.hardwareType === 'cpu'"/>
    <memory :settingData="settingData" v-else-if="settingData.hardwareType === 'memory'"/>
    <fan :settingData="settingData" v-else-if="settingData.hardwareType === 'fan'"/>
    <disk :settingData="settingData" v-else-if="settingData.hardwareType === 'disk'"/>
    <power :settingData="settingData" v-else-if="settingData.hardwareType === 'power'"/>
    <temperature :settingData="settingData" v-else-if="settingData.hardwareType === 'temperature'"/>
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
import widgetService from '@/api/home/widget/widgetService.js';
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
      form: null,
      isBeeper: false,
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      this.$nextTick(() => {
        widgetService.queryWidgetByName('hardware', {
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          hardwareType: this.settingData.hardwareType,
          config: this.settingData,
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data

            this.isBeeper = true
          } else {
            this.$message.error(res.message);
          }
        })
      })
    },
    repaitTable() {
      widgetService.queryWidgetByName('hardware', {
        resourceClass: this.settingData.resourceClass,
        resourceId: this.settingData.resourceId,
        hardwareType: this.settingData.hardwareType,
        config: this.settingData,
      }).then(res => {
        if(res.status == 200) {
          this.form = res.data
        } else {
          this.$message.error(res.message);
        }
      })
    },
  },
};
</script>
<style lang="scss">
.hardware-container {
  width: 100%;
  height: 100%;
  padding-left: 16px;
  padding-right: 16px;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--dashboard-chart-bg);
  .hardware-list {
    .hardware-row {
      border-bottom: 1px solid var(--static-table-wrapper-border-color);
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
        height: 120px;
        padding-left: 41px;
        padding-right: 24px;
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
