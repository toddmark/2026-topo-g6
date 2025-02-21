<template>
  <div>
    <hite-dialog title="FRU" :visible.sync="tableVisible" width="1200px" @close="closeTableDialog">
      <div class="dialog-wrapper">
        <concerned-indicators :params="params" :settingData="settingData" v-if="tableVisible"/>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeTableDialog">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import ConcernedIndicators from '@/app/home/dashboard/widget/concerned_indicators/chart.vue';
export default {
  name: "FruTableDialog",
  components: {
    ConcernedIndicators
  },

  props: {
  },

  data() {
    return {
      resourceId: null,
      params: {
        resourceId: null
      },
      tableVisible: false,
      settingData: {
        indicator: "host_fru",
        metricsItemsPage: [
          {
            dict: "",
            eval: "",
            flag: "0",
            name: "id",
            unit: "",
            isKey: true,
            label: "标识",
            rawType: "",
            dataType: "string",
            filtrate: false,
            isConfig: true,
            sortable: true,
            isCounter: false,
            filterContent: [],
            isPerformance: true,
            unitConverter: false,
            filterContentOptions: []
          },
          {
            dict: "",
            eval: "",
            flag: "0",
            name: "attribute",
            unit: "",
            isKey: false,
            label: "属性",
            rawType: "",
            dataType: "string",
            filtrate: false,
            isConfig: true,
            sortable: true,
            isCounter: false,
            filterContent: [],
            isPerformance: true,
            unitConverter: false,
            filterContentOptions: []
          }
        ],
        orderType: "asc",
        defaultPageSize: 10,
        orderItem: "id",
        indicatorLabel: "现场可更换单元",
        label: "FRU",
        showLabel: "1",
        frequency: -1,
        indicatorItem: ["id", "attribute"],
        indicatorType: "collection",
        name: "concerned_indicators",
        isPage: true,
        resourceClass: "bmc",
        resourceId: null
      }
    };
  },
  watch: {
  },

  created() {

  },

  methods: {
    openDialog(resourceId) {
      this.settingData.resourceId = resourceId
      this.params.resourceId = resourceId
      this.tableVisible = true
    },
    closeTableDialog() {
      this.settingData.resourceId = null
      this.params.resourceId = null
      this.tableVisible = false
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
