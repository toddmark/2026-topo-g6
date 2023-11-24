<template>
  <div class="hardware-list">
    <div class="hardware-row" v-for="(item, index) in form" :key="index">
      <div class="hardware-icon">
        <svg-icon icon-class="disk" style="width: 100%; height: 100%;" />
      </div>
      <div class="hardware-info">
        <div class="hardware-info-row">
          <div class="hardware-info-item">
            <span class="info-title">网络名称：</span>
            <el-tooltip effect="dark" :content="item.name" :disabled="item.name == null || item.name == ''" placement="top-start">
              <span class="info-text">{{ item.name }}</span>
            </el-tooltip>
          </div>
        </div>
        <div class="hardware-info-row">
          <div class="hardware-info-item">
            <span class="info-title">速率：</span>
            <el-tooltip effect="dark" :content="((item.ifHCInOctets.value == null || item.ifHCInOctets.value == ''? 0: item.ifHCInOctets.value) + (item.ifHCOutOctets.value == null || item.ifHCOutOctets.value == ''? 0: item.ifHCOutOctets.value)) + item.ifHCInOctets.unit" placement="top-start">
              <span class="info-text">{{ ((item.ifHCInOctets.value == null || item.ifHCInOctets.value == ''? 0: item.ifHCInOctets.value) + (item.ifHCOutOctets.value == null || item.ifHCOutOctets.value == ''? 0: item.ifHCOutOctets.value)) + item.ifHCInOctets.unit }}</span>
            </el-tooltip>
          </div>
        </div>
        <div class="hardware-info-row">
          <div class="hardware-info-item">
            <div class="info-title-icon">
              <i class="iconfont" style="font-size: 28px;" :style="$$theme == 'dark'? 'color: #C7D0E5': 'color: #39ADFF'">&#xe682;</i>
            </div>
            <div class="info-text-area">
              <el-tooltip effect="dark" :content="(item.ifHCInOctets.value == null || item.ifHCInOctets.value == ''? 0: item.ifHCInOctets.value) + item.ifHCInOctets.unit" placement="top-start">
                <span class="info-text-area-text">{{ (item.ifHCInOctets.value == null || item.ifHCInOctets.value == ''? 0: item.ifHCInOctets.value) + item.ifHCInOctets.unit }}</span>
              </el-tooltip>
              <span class="info-text-area-title">输入流量</span>
            </div>
          </div>
          <div class="hardware-info-item">
            <div class="info-title-icon">
              <i class="iconfont" style="font-size: 28px;" :style="$$theme == 'dark'? 'color: #C7D0E5': 'color: #39ADFF'">&#xe682;</i>
            </div>
            <div class="info-text-area">
              <el-tooltip effect="dark" :content="(item.ifHCOutOctets.value == null || item.ifHCOutOctets.value == ''? 0: item.ifHCOutOctets.value) + item.ifHCOutOctets.unit" placement="top-start">
                <span class="info-text-area-text">{{ (item.ifHCOutOctets.value == null || item.ifHCOutOctets.value == ''? 0: item.ifHCOutOctets.value) + item.ifHCOutOctets.unit }}</span>
              </el-tooltip>
              <span class="info-text-area-title">输出流量</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <hite-beeper v-if="isBeeper" type="timer" :timeout="settingData.frequency" @beep="repaitTable" ></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
  
</template>
<script>
import widgetService from '@/api/home/widget/widgetService.js';
import errNotice from "@/app/home/components/err-notice/index.vue"

export default {
  name: "disk",
  components: {
    errNotice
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
        widgetService.queryWidgetByName('host_resource_last_sampling', {
          resourceClass: this.settingData.resourceClass,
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
      widgetService.queryWidgetByName('host_resource_last_sampling', {
        resourceClass: this.settingData.resourceClass,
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
    translateStatusLabel(list) {
      if(list && list.length > 0) {
        list.forEach(item => {
          if(item.dict != null && item.dict != '' && item.status != null && item.status != '') {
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