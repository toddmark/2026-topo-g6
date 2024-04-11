<template>
  <div class="table-container">
    <div class="wd-table-wrapper">
      <div class="wd-table-content" ref="wd-table-content">
        <hite-static-table
          ref="indicatorTable"
          :value="indicatorPage"
          :config="indicatorTableConfig"
          @sortChange="sortChange"
          @expand-change="expandChange"
        >
          <template v-slot:expand="expand">
            <div>
              <div class="collction-select"
                   v-if="expand.row.type === 'collection'">
                <span class="title">键值</span>
                <div class="select-btn">
                  <hite-select v-if="expand.row.hasOwnProperty('value')" v-model="expand.row.componentId" :options="expand.row.keyOptions" placeholder="请选择"
                               @change="keyValueChange(expand.row)"></hite-select>
                </div>
              </div>
              <hite-static-table ref="indicatorItemsTable" :config="indicatorItemsTableConfig"
                                 v-model="expand.row.itemPage" no-hover>
                <template v-slot:row="scope">
                  <template v-if="scope.column.name == 'preValue'">
                    <template v-if="(scope.row.indicatorName == 'system' && scope.row.itemName == 'upTime') || (scope.row.indicatorName == 'host_info' && scope.row.itemName == 'uptime')">
                      {{ __formatDiff(scope.row.preValue * 10) }}
                    </template>
                    <template v-else>
                      {{ scope.row.dataType != 'string' && scope.row.dataType != 'enum' && !scope.row.isKey && scope.row.dataType != 'timetick' && scope.row.preValue != null && scope.row.preValue !== ''? __tFormatNumber(scope.row.preValue, scope.row.unit): scope.row.preValue || '--' }}
                    </template>
                  </template>
                  <template v-if="scope.column.name == 'lastValue'">
                    <template v-if="(scope.row.indicatorName == 'system' && scope.row.itemName == 'upTime') || (scope.row.indicatorName == 'host_info' && scope.row.itemName == 'uptime')">
                      {{ __formatDiff(scope.row.lastValue * 10) }}
                    </template>
                    <template v-else>
                      {{ scope.row.dataType != 'string' && scope.row.dataType != 'enum' && !scope.row.isKey && scope.row.dataType != 'timetick' && scope.row.lastValue != null && scope.row.lastValue !== ''? __tFormatNumber(scope.row.lastValue, scope.row.unit): scope.row.lastValue || '--' }}
                    </template>
                  </template>
                </template>
              </hite-static-table>
            </div>
          </template>
        </hite-static-table>
      </div>
    </div>
    <hite-dialog title="历史数据" :visible.sync="showHistoryChartVisible" width="900px"
                 @close="showHistoryChartVisible = false">
      <div class="dialog-wrapper">
        <history-chart v-if="showHistoryChartVisible" :data="indicatorItemsChartForm"
                       :frequency="this.settingData.frequency" @isBusy="isBusy"/>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="showHistoryChartVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="实时数据" :visible.sync="showRealTimeChartVisible" width="900px"
                 @close="showRealTimeChartVisible = false">
      <div class="dialog-wrapper">
        <real-time-chart v-if="showRealTimeChartVisible" :data="indicatorItemsChartForm" @isBusy="isBusy"/>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="showRealTimeChartVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency"
                 @beep="repaintTable"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
import widgetService from '@/api/home/widget/widgetService.js';
import HistoryChart from "./historyChart.vue";
import RealTimeChart from "./realTimeChart.vue";
import errNotice from "@/app/home/components/err-notice/index.vue"
import metricsService from "@/api/monitor/metricsService.js"

export default {
  name: 'tableChart',
  components: {
    HistoryChart,
    RealTimeChart,
    errNotice
  },
  props: {
    settingData: {
      type: Object
    }
  },
  data() {
    return {
      form: null,
      isBeeper: false,
      indicatorTableConfig: {
        selectMode: false,
        columns: [
          {name: 'arrow', label: "", type: 'expand', sortable: false, width: 50},
          {name: "name", label: "采集指标标识", width: 123, sortable: "auto"},
          {
            name: "label",
            label: "采集指标名称",
            width: 130,
            type: "router",
            router: {
              name: "metricsDetail",
              params: "id",
              params: [
                { paramKey: 'id',  key: "id"},
                { paramKey: 'selectClass', key: "selectClass"}
              ],
            },
            sortable: "auto"
          },
          {
            name: "interval",
            label: "采集频率",
            type: 'enum',
            enum: 'monitor_sampling_interval',
            width: 80,
            sortable: "auto"
          },
          {name: "type", label: "指标分类", type: 'enum', enum: 'monitor_indicator_type', width: 110, widthFixed: true,sortable: "auto"},
          {name: "collectorTime", label: "最近采集时间", type: Date, width: 180, widthFixed: true, sortable: "auto"}
        ],
        tableHeight: undefined,
        sort: {column: 'collectorTime', order: 'desc'},
      },
      expandRows: [],
      indicatorPage: [],
      indicatorItemsTableConfig: {
        selectMode: false,
        columns: [
          {name: "itemName", label: "指标项标识", width: 123, sortable: "auto"},
          {name: "label", label: "指标项名称", width: 130, sortable: "auto"},
          // {name: "unit", label: "单位", width: 100, widthFixed: true, sortable: "auto"},
          {name: "preValue", label: "上一次取值", width: 100, type: "template", sortable: "auto"},
          {name: "lastValue", label: "最近采集值", width: 100, type: "template", sortable: "auto"},
        ],
        operation: {
          width: 80,
          actions: [
            {
              label: "历史数据", icon: "&#xe633;", act: this.showHistoryChart, hide: true, validate: (row, index) => {
                return row.dataType != 'string' && row.dataType != 'enum' && !row.isKey && row.dataType != 'timetick' && (row.indicatorName != 'host_info' || (row.indicatorName == 'host_info' && row.itemName != 'uptime')) && (row.indicatorName != 'system' || (row.indicatorName == 'system' && row.itemName != 'upTime'));
              }
            },
            {
              label: "实时数据", icon: "&#xe632;", act: this.showRealTimeChart, hide: true, validate: (row, index) => {
                return row.dataType != 'string' && row.dataType != 'enum' && !row.isKey && row.dataType != 'timetick' && row.indicatorName != 'ip_status' && row.indicatorName != 'dev_status' && this.settingData.resourceClass != 'Link' && this.settingData.resourceClass != 'PhysicalLink' && (row.indicatorName != 'host_info' || (row.indicatorName == 'host_info' && row.itemName != 'uptime'))  && (row.indicatorName != 'system' || (row.indicatorName == 'system' && row.itemName != 'upTime'));
              }
            }
          ]
        },
        sort: {},
      },
      indicatorItemsChartForm: {
        resourceClass: '',
        resourceId: null,
        indicatorId: null,
        indicatorName: '',
        itemName: '',
        itemLabel: '',
        unit: '',
        keyValue: '',
        alias: ''
      },
      showHistoryChartVisible: false,
      showRealTimeChartVisible: false,
      orderColName: null,
      orderRank: null
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    init() {
      this.repaintTable().then(() => {
        this.isBeeper = true
        this.$nextTick(() => {
          if(this.$refs['wd-table-content']) {
            const tableHeight = this.$refs['wd-table-content'].clientHeight
            this.indicatorTableConfig.tableHeight = tableHeight
          }
        })
      })
    },
    repaintTable() {
      return widgetService.queryWidgetByName.call(this, 'latest_sampling', {
        resourceClass: this.settingData.resourceClass,
        resourceId: this.settingData.resourceId,
        config: this.settingData,
        indicator: this.settingData.indicator.join(','),
      }).then(res => {
        if (res.status == 200) {
          this.indicatorPage = res.data.map((item) => {
            item.selectClass = this.settingData.resourceClass;
            return item;
          });
          this.orderColName != null && this.orderPage(this.orderColName, this.orderRank)

          this.expandRows.forEach(row => {
            let expandRow = this.indicatorPage.find(r=>r.id===row.id);
            if(expandRow) {
              this.loadExpandData(expandRow);
            }
          });
        } else {
          this.$refs.errNotice.open(res.message)
        }
      });
    },
    sortChange(sort) {
      if (!sort) {
        return
      }
      this.orderColName = sort.column
      this.orderRank = sort.order
      this.orderPage(this.orderColName, this.orderRank)
    },
    orderPage(orderColName, orderRank) {
      if (this.indicatorPage.length > 0) {
        this.indicatorPage.sort((a, b) => {
          if (orderRank === 'desc') {
            if (Number.isNaN(Number(b[orderColName]))) {
              return (b[orderColName] + '').localeCompare(a[orderColName] + '')
            } else {
              return b[orderColName] - a[orderColName]
            }
          } else {
            if (Number.isNaN(Number(a[orderColName]))) {
              return (a[orderColName] + '').localeCompare(b[orderColName] + '')
            } else {
              return a[orderColName] - b[orderColName]
            }
          }
        })
      }
    },
    keyValueChange(row) {
      const currValue = row.value.find(v => v.componentId === row.componentId)
      this.$set(row, 'itemPage', row.items.map(i => {
        let preValue = currValue?.preData?.[i.name]
        let lastValue = currValue?.data?.[i.name]
        if (i.dict != null && i.dict !== '') {
          if ((preValue != null && preValue != '') || (lastValue != null && lastValue != '')) {
            const dictionaryCache = this.$store.getters.dictionaryInfo
            const options = dictionaryCache[i.dict].options
            for (let val of options) {
              const enumValue = this.changeType(dictionaryCache[i.dict], val.value)
              if (preValue != null && preValue != '' && preValue === enumValue) {
                preValue = val.label
              }
              if (lastValue != null && lastValue != '' && lastValue === enumValue) {
                lastValue = val.label
              }
            }
          }
        }
        return {
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          indicatorId: row.id,
          indicatorName: row.name,
          indicatorLabel: row.label,
          itemName: i.name,
          lastTime: row.collectorTime,
          label: i.label,
          unit: i.unit,
          dataType: i.dataType,
          keyValue: currValue?.componentId,
          preValue: preValue,
          lastValue: lastValue,
          isKey: i.isKey
        }
      }))
    },
    showHistoryChart(row) {
      this.indicatorItemsChartForm.resourceClass = row.resourceClass
      this.indicatorItemsChartForm.resourceId = row.resourceId
      this.indicatorItemsChartForm.indicatorId = row.indicatorId
      this.indicatorItemsChartForm.indicatorName = row.indicatorName
      this.indicatorItemsChartForm.itemName = row.itemName
      this.indicatorItemsChartForm.alias = row.keyValue != null && row.keyValue != '' ? row.indicatorLabel + '-' + row.label + '-' + row.keyValue : row.indicatorLabel + '-' + row.label
      this.indicatorItemsChartForm.unit = row.unit
      this.indicatorItemsChartForm.keyValue = row.keyValue
      this.showHistoryChartVisible = true
    },
    showRealTimeChart(row) {
      this.indicatorItemsChartForm.resourceClass = row.resourceClass
      this.indicatorItemsChartForm.resourceId = row.resourceId
      this.indicatorItemsChartForm.indicatorId = row.indicatorId
      this.indicatorItemsChartForm.indicatorName = row.indicatorName
      this.indicatorItemsChartForm.itemName = row.itemName
      this.indicatorItemsChartForm.alias = row.keyValue != null && row.keyValue != '' ? row.indicatorLabel + '-' + row.label + '-' + row.keyValue : row.indicatorLabel + '-' + row.label
      this.indicatorItemsChartForm.unit = row.unit
      this.indicatorItemsChartForm.keyValue = row.keyValue
      this.indicatorItemsChartForm.lastValue = row.lastValue
      this.indicatorItemsChartForm.lastTime = row.lastTime
      this.showRealTimeChartVisible = true
    },
    changeType(val, enumValue) {
      if (val.dataType === "number") {
        enumValue = +enumValue;
      } else if (val.dataType === "boolean" && enumValue === "true") {
        enumValue = true;
      } else if (val.dataType === "boolean" && enumValue === "false") {
        enumValue = false;
      }
      return enumValue
    },
    loadExpandData(row) { //加载row行的展开数据
      this.$emit('isBusy', true)
      metricsService.getLatestSamplingValue(this.settingData.resourceId, row.name).then(res => {
        if (res.status === 200) {
          const values = res.data[row.name]
          this.$set(row, 'value', values)
          if (values && values.length > 0) {
            if (row.type === 'collection') { // 多实例
              if (row.componentId == null) {
                this.$set(row, 'componentId', values[0].componentId)
              }
              const currValue = values.find(v => v.componentId === row.componentId)
              if (row.items && row.items.length > 0) {
                row.keyOptions = values.map(v => ({
                  label: v.componentId,
                  value: v.componentId
                }))
                this.$set(row, 'itemPage', row.items.map(i => {
                  let preValue = currValue?.preData?.[i.name]
                  let lastValue = currValue?.data?.[i.name]
                  if (i.dataType === 'enum' && i.dict != null && i.dict !== '') {
                    if ((preValue != null && preValue !== '') || (lastValue != null && lastValue !== '')) {
                      const dictionaryCache = this.$store.getters.dictionaryInfo
                      const options = dictionaryCache[i.dict].options
                      for (let val of options) {
                        const enumValue = this.changeType(dictionaryCache[i.dict], val.value)
                        if (preValue != null && preValue !== '' && preValue === enumValue) {
                          preValue = val.label
                        }
                        if (lastValue != null && lastValue !== '' && lastValue === enumValue) {
                          lastValue = val.label
                        }
                      }
                    }
                  }
                  return {
                    resourceClass: this.settingData.resourceClass,
                    resourceId: this.settingData.resourceId,
                    indicatorId: row.id,
                    indicatorName: row.name,
                    indicatorLabel: row.label,
                    itemName: i.name,
                    lastTime: row.collectorTime,
                    label: i.label,
                    unit: i.unit,
                    dataType: i.dataType,
                    keyValue: currValue?.componentId,
                    preValue: preValue,
                    lastValue: lastValue,
                    isKey: i.isKey
                  }
                }))
              } else {
                this.$set(row, 'itemPage', [])
              }
            } else { // 单实例
              if (row.items && row.items.length > 0) {
                this.$set(row, 'itemPage', row.items.map(i => {
                  let preValue = values[0].preData?.[i.name]
                  let lastValue = values[0].data?.[i.name]
                  if (i.dataType === 'enum' && i.dict != null && i.dict !== '') {
                    if ((preValue != null && preValue !== '') || (lastValue != null && lastValue !== '')) {
                      const dictionaryCache = this.$store.getters.dictionaryInfo
                      const options = dictionaryCache[i.dict].options
                      for (let val of options) {
                        const enumValue = this.changeType(dictionaryCache[i.dict], val.value)
                        if (preValue != null && preValue !== '' && preValue === enumValue) {
                          preValue = val.label
                        }
                        if (lastValue != null && lastValue !== '' && lastValue === enumValue) {
                          lastValue = val.label
                        }
                      }
                    }
                  }
                  return {
                    resourceClass: this.settingData.resourceClass,
                    resourceId: this.settingData.resourceId,
                    indicatorId: row.id,
                    indicatorName: row.name,
                    indicatorLabel: row.label,
                    itemName: i.name,
                    lastTime: row.collectorTime,
                    label: i.label,
                    unit: i.unit,
                    dataType: i.dataType,
                    preValue: preValue,
                    lastValue: lastValue,
                    isKey: i.isKey
                  }
                }))
              } else {
                this.$set(row, 'itemPage', [])
              }
            }
          } else {
            this.$set(row, 'itemPage', row.items.map(i => {
              row.keyOptions = []
              return {
                resourceClass: this.settingData.resourceClass,
                resourceId: this.settingData.resourceId,
                indicatorId: row.id,
                indicatorName: row.name,
                indicatorLabel: row.label,
                itemName: i.name,
                lastTime: row.collectorTime,
                label: i.label,
                unit: i.unit,
                dataType: i.dataType,
                keyValue: '',
                preValue: '',
                lastValue: '',
                isKey: i.isKey
              }
            }))
      }
        } else {
          this.$refs.errNotice.open(res.message)
        }
        this.$emit('isBusy', false)
      })
    },
    expandChange(row, expandedRows) {
      this.expandRows = expandedRows;
      const index = expandedRows.findIndex(er => er.id == row.id)
      if (index >= 0) {
        this.loadExpandData(row)
      }
    },
    isBusy(val) {
      this.$emit('isBusy', val)
    },
    refreshSize() {
      this.$nextTick(() => {
        if(this.$refs['wd-table-content']) {
          const tableHeight = this.$refs['wd-table-content'].clientHeight
          this.indicatorTableConfig.tableHeight = tableHeight
        }
      })
    },
  },
}
</script>
<style lang="scss" scoped>
.table-container {
  width: 100%;
  height: 100%;
  padding-left: 8px;
  padding-right: 8px;
  padding-top: 8px;
  padding-bottom: 8px;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  display: flex;
  flex-direction: column;

  .wd-table-wrapper {
    height: 100%;
    border: 1px solid transparent;
    display: flex;
    flex-direction: column;
    position: relative;

    .wd-table-content {
      flex: 1;
      overflow: hidden;

      .collction-select {
        display: flex;
        padding-top: 4px;
        padding-bottom: 4px;
        line-height: 36px;
        background: var(--basic-bg-color);
        border: 1px solid var(--header-row-class-name-border-color);
        border-bottom: 0 none;

        .title {
          margin-left: 14px;
          margin-right: 8px;
          white-space: nowrap;
          color: var(--basic-font-color);
          line-height: 32px;
        }

        .select-btn {
          width: 360px;
        }
      }

    }
  }
}
</style>
