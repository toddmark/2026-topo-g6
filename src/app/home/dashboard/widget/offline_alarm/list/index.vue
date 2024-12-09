<template>
  <div class="offline_alarm-container">
    <div class="offline_alarm-body">
      <template v-if="form && form.length > 0">
        <div class="offline_alarm-row">
          <div :class="['offline_alarm-item-wrapper', {'offline_alarm-item-wrapper-single': form.length == 1 }]" v-for="(item, index) in form.slice(0, 3)" :key="index">
            <div :class="['offline_alarm-item', 'offline_alarm-item-'+item.duration]">
              <p class="offline_alarm-item-count" @click="toAlarm(item.duration)">{{ item.alarmCount }}</p>
              <span class="offline_alarm-item-title">大于{{ item.duration }}小时未恢复</span>
            </div>
          </div>
        </div>
        <div class="offline_alarm-row" v-if="form.length > 3">
          <div :class="['offline_alarm-item-wrapper', {'offline_alarm-item-wrapper-single': form.length == 4 }]" v-for="(item, index) in form.slice(3)" :key="index">
            <div :class="['offline_alarm-item', 'offline_alarm-item-'+item.duration]">
              <p class="offline_alarm-item-count" @click="toAlarm(item.duration)">{{ item.alarmCount }}</p>
              <span class="offline_alarm-item-title">大于{{ item.duration }}小时未恢复</span>
            </div>
          </div>
        </div>
      </template>
      <no-data v-else-if="isBeeper"></no-data>
      <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="init" ></hite-beeper>
      <err-notice ref="errNotice"></err-notice>
    </div>
  </div>
</template>
<script>
import widgetService from '@/api/home/widget/widgetService.js';
import errNotice from "@/app/home/components/err-notice/index.vue"
import noData from "@/app/home/components/no-data"

export default {
  name: "formChart",
  components: {
    errNotice,
    noData
  },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
    return {
      form: [],
      isBeeper: false,
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      widgetService.queryWidgetByName.call(this, 'offline_alarm', {
        resourceId: this.settingData.resourceId != null && this.settingData.resourceId.length > 0 ? this.settingData.resourceId.join(',') : null,
        alarmLevel: this.settingData.alarmLevel.join(','),
        duration: this.settingData.duration.join(','),
        config: this.settingData,
      }).then(res => {
        if(res.status == 200) {
          this.form = res.data?.[0] || []
          this.isBeeper = true
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })
  
    },
    toAlarm(hours) {
      this.$toPage({
        name: 'alarmHistoryPage',
        params: {
          resourceId: this.settingData.resourceId != null && this.settingData.resourceId.length > 0 ? this.settingData.resourceId.join(',') : -1,
          detectorId: -1,
        },
        query: {
          source: 'offline_alarm',
          resourceClass: this.settingData.resourceClass != null && this.settingData.resourceClass.length > 0 ? this.settingData.resourceClass.join(',') : null,
          alarmType: this.currTypeArr && this.currTypeArr.length > 0 ? this.currTypeArr.join(',') : this.alarmType,
          alarmLevel: this.settingData.alarmLevel.join(','),
          hours: hours
        },
      })
    },
  },
};
</script>
<style lang="scss">
.offline_alarm-container {
  width: 100%;
  height: 100%;
  padding-left: 38px;
  padding-right: 38px;
  padding-top: 5px;
  overflow-y: auto;
  overflow-x: auto;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  
  .offline_alarm-body {
    min-width: 500px;
    min-height: 260px;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    flex-wrap: wrap;
    .offline_alarm-row {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      .offline_alarm-item-wrapper {
        width: calc(50% - 83px);
        display: flex;
        justify-content: center;
        align-items: center;
        &:first-child {
          width: calc(25% + 41.5px);
          justify-content: flex-start;
        }
        &:last-child {
          width: calc(25% + 41.5px);
          justify-content: flex-end;
        }
        &.offline_alarm-item-wrapper-single {
          justify-content: center;
        }
      }
      .offline_alarm-item {
        width: 166px;
        height: 130px;
        position: relative;
        .offline_alarm-item-count {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          font-weight: 400;
          font-size: 24px;
          text-align: center;
          color: #39ADFF;
          line-height: 32px;
          height: 32px;
          cursor: pointer;
        }
        .offline_alarm-item-title {
          position: absolute;
          top: 32px;
          left: 50%;
          transform: translateX(-50%);
          font-weight: 400;
          font-size: 14px;
          text-align: center;
          color: var(--basic-font-color);
          line-height: 22px;
          white-space: nowrap;
        }
        &.offline_alarm-item-2 {
          background: url('/static/images/widget/wd_offline_alarm_2.svg');
        }
        &.offline_alarm-item-4 {
          background: url('/static/images/widget/wd_offline_alarm_4.svg');
        }
        &.offline_alarm-item-6 {
          background: url('/static/images/widget/wd_offline_alarm_6.svg');
        }
        &.offline_alarm-item-8 {
          background: url('/static/images/widget/wd_offline_alarm_8.svg');
        }
        &.offline_alarm-item-12 {
          background: url('/static/images/widget/wd_offline_alarm_12.svg');
        }
        &.offline_alarm-item-24 {
          background: url('/static/images/widget/wd_offline_alarm_24.svg');
        }
        
      }
    }
  }
}
</style>
