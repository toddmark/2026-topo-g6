<template>
  <div>
    <hite-dialog title="当前告警" :visible.sync="ipTableVisible" width="1200px" @close="closeIpTableDialog">
      <div class="dialog-wrapper">
        <curr-alarm :params="params" :settingData="settingData" v-if="ipTableVisible"/>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeIpTableDialog">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import CurrAlarm from '@/app/home/dashboard/widget/alarm/chart.vue';

import {
  executeAnimation
} from "@/app/monitor/topology/g6Assets/utils";
export default {
  name: "CurrAlarmDialog",
  components: {
    CurrAlarm
  },

  props: {
  },

  data() {
    return {
      resourceId: null,
      params: {},
      ipTableVisible: false,
      settingData: {
        frequency: -1
      }
    };
  },
  watch: {
  },

  created() {

  },

  methods: {
    openDialog(args = {}) {
      const { resourceId, resourceClass } = args;
      this.resourceId = resourceId
      const alarmLevel = this.$store.getters.dictionaryInfo['monitor_detector_level'].options.map(option => parseInt(option.value))
      this.params = {
        resourceId: this.resourceId,
        alarmType: this.$$hiteConfig.topo.config.currAlarmType,
        alarmLevel: alarmLevel,
        showRecentRecoverInterval: false,
        resourceClass,
      }
      this.ipTableVisible = true
      this.settingData = {
        frequency: -1
      }
    },
    closeIpTableDialog() {
      this.resourceId = null
      this.ipTableVisible = false
    },
  },
};
</script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 10px 26px 10px 26px;
  ::v-deep .chart-body {
    position: relative;
    min-height: 150px;
  }
}
</style>
