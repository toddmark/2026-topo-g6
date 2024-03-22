<template>
  <div class="hardware-body">
    <div class="hardware-list" v-if="form && form.length > 0">
      <div class="hardware-row" v-for="rowIndex in Math.floor((form.length + 1) / 2)" :key="rowIndex">
        <div class="hardware-item" v-for="(item, index) in form.slice(2*(rowIndex-1), 2*(rowIndex-1)+2)" :key="'item'+(2*(rowIndex-1)+ index)">
          <div class="hardware-icon">
            <svg-icon icon-class="temperature" style="width: 100%; height: 100%;" />
          </div>
          <div class="hardware-info">
            <div class="hardware-info-item">
              <span class="info-title">名称：</span>
              <hite-tooltip effect="dark" :content="item.name" :disabled="item.name == null || item.name == ''" placement="top-start">
                <span class="info-text">{{ item.name }}</span>
              </hite-tooltip>
            </div>
            <div class="hardware-info-item">
              <span class="info-title">状态：</span>
              <hite-tooltip effect="dark" :content="item.statusLabel || '--'" :disabled="item.statusLabel == null || item.statusLabel == ''" placement="top-start">
                <span class="info-text" :class="getStatusColor(item.status)">{{ item.statusLabel || '--' }}</span>
              </hite-tooltip>
            </div>
            <div class="hardware-info-item">
              <span class="info-title">温度：</span>
              <hite-tooltip effect="dark" :content="item.value != null && item.value != ''? __tFormatUnit(item.value, item.unit) : '--'" :disabled="item.value == null || item.value == ''" placement="top-start">
                <span class="info-text">{{ item.value != null && item.value != ''? __tFormatUnit(item.value, item.unit) : '--' }}</span>
              </hite-tooltip>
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
  name: "temperature",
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
        widgetService.queryWidgetByName.call(this, 'network_hardware', {
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          hardwareType: 'temperature',
          config: this.settingData,
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data
            this.translateStatusLabel(this.form)
            this.isBeeper = true
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      })
    },
    repaintTable() {
      widgetService.queryWidgetByName.call(this, 'network_hardware', {
        resourceClass: this.settingData.resourceClass,
        resourceId: this.settingData.resourceId,
        hardwareType: 'temperature',
        config: this.settingData,
      }).then(res => {
        if(res.status == 200) {
          this.form = res.data
          this.translateStatusLabel(this.form)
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
          } else {
            this.$set(item, 'statusLabel', item.status)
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
      if(status == 0) {
        return 'normal'
      } else if(status == 1) {
        return 'lowtrap'
      } else if(status == 2) {
        return 'hightrap'
      } else {
        return 'unknown'
      }
    }
  },
};
</script>
