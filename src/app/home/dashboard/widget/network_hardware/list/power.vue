<template>
  <div class="hardware-list">
    <div class="hardware-row" v-for="rowIndex in Math.floor((form.length + 1) / 2)" :key="rowIndex">
      <div class="hardware-item" v-for="(item, index) in form.slice(2*(rowIndex-1), 2*(rowIndex-1)+2)" :key="'item'+(2*(rowIndex-1)+ index)">
        <div class="hardware-icon">
          <svg-icon icon-class="power" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-item">
            <span class="info-title">标识：</span>
            <el-tooltip effect="dark" :content="item.name" placement="top-start">
              <span class="info-text">{{ item.name }}</span>
            </el-tooltip>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">状态：</span>
            <span class="info-text">{{ item.status }}</span>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">功率：</span>
            <span class="info-text">{{ item.value + item.unit }}</span>
          </div>
        </div>
      </div>
    </div>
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

export default {
  name: "power",
  components: {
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
        widgetService.queryWidgetByName('network_hardware', {
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          hardwareType: 'power',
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
      widgetService.queryWidgetByName('network_hardware', {
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          hardwareType: 'power',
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