<template>
  <div class="hardware-body disk">
    <div class="hardware-list" v-if="form && form.length > 0">
      <div class="hardware-row" v-for="(item, index) in form" :key="index">
        <div class="hardware-icon">
          <svg-icon icon-class="disk" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-row">
            <div class="hardware-info-item">
              <span class="info-title">磁盘名称：</span>
              <hite-tooltip effect="dark" :content="item.name != null? item.name.value: '--'" :disabled="item.name == null || item.name.value == null || item.name.value == ''" placement="top-start">
                <span class="info-text">{{ item.name != null? item.name.value: '--' }}</span>
              </hite-tooltip>
            </div>
          </div>
          <div class="hardware-info-row">
            <div class="hardware-info-item">
              <span class="info-title">读速度：</span>
              <hite-tooltip effect="dark" :content="Number.isNaN(Number(item.rbps.value))? 0: __tFormatUnit(item.rbps.value, item.rbps.unit)" placement="top-start">
                <span class="info-text">
                  {{ Number.isNaN(Number(item.rbps.value))? 0: __tFormatUnit(item.rbps.value, item.rbps.unit) }}
                </span>
              </hite-tooltip>
            </div>
            <div class="hardware-info-item">
              <span class="info-title">写速度：</span>
              <hite-tooltip effect="dark" :content="Number.isNaN(Number(item.wbps.value))? 0: __tFormatUnit(item.wbps.value, item.wbps.unit)" placement="top-start">
                <span class="info-text">
                  {{ Number.isNaN(Number(item.wbps.value))? 0: __tFormatUnit(item.wbps.value, item.wbps.unit) }}
                </span>
              </hite-tooltip>
            </div>
          </div>
          <div class="hardware-info-row">
            <div class="hardware-info-item">
              <span class="info-title">总容量：</span>
              <hite-tooltip effect="dark" :content="Number.isNaN(Number(item.total.value))? 0: __tFormatUnit(item.total.value, item.total.unit)" placement="top-start">
                <span class="info-text">
                  {{ Number.isNaN(Number(item.total.value))? 0: __tFormatUnit(item.total.value, item.total.unit) }}
                </span>
              </hite-tooltip>
            </div>
            <div class="hardware-info-item">
              <span class="info-title">已用：</span>
              <hite-tooltip effect="dark" :content="Number.isNaN(Number(item.used.value))? 0: __tFormatUnit(item.used.value, item.used.unit)" placement="top-start">
                <span class="info-text">
                  {{ Number.isNaN(Number(item.used.value))? 0: __tFormatUnit(item.used.value, item.used.unit) }}
                </span>
              </hite-tooltip>
            </div>
            <div class="hardware-info-item">
              <span class="info-title">剩余：</span>
              <hite-tooltip effect="dark" :content="__tFormatUnit(((Number.isNaN(Number(item.total.value))? 0: item.total.value) - (Number.isNaN(Number(item.used.value))? 0: item.used.value)),  item.used.unit)"  placement="top-start">
                <span class="info-text">{{ __tFormatUnit(((Number.isNaN(Number(item.total.value))? 0: item.total.value) - (Number.isNaN(Number(item.used.value))? 0: item.used.value)),  item.used.unit) }}</span>
              </hite-tooltip>
            </div>
          </div>
          <div class="hardware-info-row">
            <div class="hardware-info-item">
              <hite-progress :stroke-width="14" :percentage="Number.isNaN(parseInt(item.used.value * 10000 / item.total.value) / 100)? 0: parseInt(item.used.value * 10000 / item.total.value) / 100" class="used-progress" style="margin-top: 4px;"></hite-progress>
            </div>
          </div>
        </div>
      </div>
    </div>
    <no-data v-else-if="isBeeper"></no-data>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaintTable" ></hite-beeper>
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
          hardwareType: 'disk',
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
    repaintTable() {
      widgetService.queryWidgetByName.call(this, 'host_resource_last_sampling', {
        resourceId: this.settingData.resourceId,
        hardwareType: 'disk',
        config: this.settingData,
      }).then(res => {
        if(res.status == 200) {
          this.form = res.data
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })
    },
    translateStatusLabel(list) {
      if(list && list.length > 0) {
        list.forEach(item => {
          if(item.dict != null && item.dict !== '' && item.status != null && item.status !== '') {
            const dictionaryCache = this.$store.getters.dictionaryInfo
            const options = dictionaryCache[item.dict].options
            for (let val of options) {
              const enumValue = this.changeType(dictionaryCache[item.dict], val.value)
              if (item.status === enumValue) {
                this.$set(item, 'statusLabel', val.label)
                break
              }
            }
          }
        })
      }
    },
    changeType(val, enumValue) {
      if (val.dataType === "number"){
        enumValue = +enumValue;
      } else if (val.dataType === "boolean" && enumValue === "true"){
        enumValue = true;
      }else if (val.dataType === "boolean" && enumValue === "false"){
        enumValue = false;
      }
      return enumValue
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
