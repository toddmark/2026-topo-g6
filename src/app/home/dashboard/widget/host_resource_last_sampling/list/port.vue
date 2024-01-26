<template>
  <div class="hardware-body port">
    <div class="hardware-list" v-if="form && form.length > 0">
      <div class="hardware-row" v-for="(item, index) in form" :key="index">
        <div class="hardware-icon">
          <svg-icon :icon-class="item.status.value == 1? 'wd-port-status-linked': item.status.value == 2? 'wd-port-status-unlink': 'wd-port-status-unknown'" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-row">
            <div class="hardware-info-item">
              <span class="info-title">网络名称：</span>
              <hite-tooltip effect="dark" :content="item.ifName != null? item.ifName.value: '--'" :disabled="item.ifName == null || item.ifName.value == null || item.ifName.value == ''" placement="top-start">
                <span class="info-text">{{ item.ifName != null? item.ifName.value: '--' }}</span>
              </hite-tooltip>
            </div>
          </div>
          <div class="hardware-info-row">
            <div class="hardware-info-item">
              <span class="info-title">速率：</span>
              <hite-tooltip effect="dark" :content="this.__tFormatUnit(((Number.isNaN(Number(item.inBytes.value))? 0: item.inBytes.value) + (Number.isNaN(Number(item.outBytes.value))? 0: item.outBytes.value)), item.inBytes.unit)" placement="top-start">
                <span class="info-text">{{ this.__tFormatUnit(((Number.isNaN(Number(item.inBytes.value))? 0: item.inBytes.value) + (Number.isNaN(Number(item.outBytes.value))? 0: item.outBytes.value)), item.inBytes.unit) }}</span>
              </hite-tooltip>
            </div>
          </div>
          <div class="hardware-info-row">
            <div class="hardware-info-item">
              <div class="info-title-icon">
                <svg-icon icon-class="wd-port-flow-in-out" style="width: 40px; height: 40px;"/>
              </div>
              <div class="info-text-area">
                <hite-tooltip effect="dark" :content="Number.isNaN(Number(item.inBytes.value))? 0: this.__tFormatUnit(item.inBytes.value, item.inBytes.unit)" placement="top-start">
                  <span class="info-text-area-text">{{ Number.isNaN(Number(item.inBytes.value))? 0: this.__tFormatUnit(item.inBytes.value, item.inBytes.unit) }}</span>
                </hite-tooltip>
                <span class="info-text-area-title">输入流量</span>
              </div>
            </div>
            <div class="hardware-info-item">
              <div class="info-title-icon">
                <svg-icon icon-class="wd-port-flow-in-out" style="width: 40px; height: 40px;"/>
              </div>
              <div class="info-text-area">
                <hite-tooltip effect="dark" :content="Number.isNaN(Number(item.outBytes.value))? 0: this.__tFormatUnit(item.outBytes.value, item.outBytes.unit)" placement="top-start">
                  <span class="info-text-area-text">{{ Number.isNaN(Number(item.outBytes.value))? 0: this.__tFormatUnit(item.outBytes.value, item.outBytes.unit) }}</span>
                </hite-tooltip>
                <span class="info-text-area-title">输出流量</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <no-data v-else></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaitTable" ></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
  
</template>
<script>
import widgetService from '@/api/home/widget/widgetService.js';
import errNotice from "@/app/home/components/err-notice/index.vue"
import noData from "@/app/home/components/no-data"

export default {
  name: "disk",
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
      root: "",
      form: [],
      isBeeper: false,
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      this.$nextTick(() => {
        widgetService.queryWidgetByName.call(this, 'host_resource_last_sampling', {
          resourceId: this.settingData.resourceId,
          hardwareType: 'port',
          config: this.settingData,
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data
            this.isBeeper = true
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      })
    },
    repaitTable() {
      widgetService.queryWidgetByName.call(this, 'host_resource_last_sampling', {
        resourceId: this.settingData.resourceId,
        hardwareType: 'port',
        config: this.settingData,
      }).then(res => {
        if(res.status == 200) {
          this.form = res.data
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })
    },
    getStatusColor(status) {
      if(status == 1) {
        return 'normal'
      } else if(status == 2) {
        return 'exception'
      } else if(status == 3) {
        return 'uninstalled'
      } else {
        return 'unknown'
      }
    }
  },
};
</script>