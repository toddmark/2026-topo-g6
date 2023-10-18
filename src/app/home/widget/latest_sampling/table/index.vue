<template>
  <div class="table-container">
    <div class="wd-table-wrapper">
      <div class="wd-table-content">
        <hite-static-table
          ref="indicatorTable"
          :value="indicatorPage"
          :config="indicatorTableConfig"
          @sortChange="sortChange"
        >
          <template v-slot:row="scope">
            <a v-if="scope.column.name == 'label'" @click="$router.push({name: 'metricsDetail', params:{selectClass: settingData.resourceClass, id: scope.row.id}})" style="color:#18AFFF">{{ scope.row.label }}</a>
          </template>
          <template v-slot:expand="expand">
            <div>
              <div class="collction-select" v-if="expand.row.type === 'collection' && expand.row.items && expand.row.items.length > 0 && expand.row.value && expand.row.value.length > 0">
                <span class="title">键值</span>
                <div class="select-btn">
                  <hite-select v-model="expand.row.componentId" :options="expand.row.keyOptions" placeholder="请选择" @change="keyValueChange(expand.row)"></hite-select>
                </div>
              </div>
              <hite-static-table ref="indicatorItemsTable" :config="indicatorItemsTableConfig" v-model="expand.row.itemPage">
              </hite-static-table>
            </div>
          </template>
        </hite-static-table>
      </div>
    </div>
    <hite-dialog title="历史数据" :visible.sync="showHistoryChartVisible" width="1000px" destroy-on-close append-to-body>
      <div class="dialog-wrapper">
        <history-chart v-if="showHistoryChartVisible" :indicatorName="indicatorItemsChartForm.indicatorName" :resourceId="settingData.resourceId" :itemName="indicatorItemsChartForm.itemName" :unit="indicatorItemsChartForm.unit" :keyValue="indicatorItemsChartForm.keyValue" :alias="indicatorItemsChartForm.alias"/>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="primary" @click="showHistoryChartVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="实时数据" :visible.sync="showRealTimeChartVisible" width="1000px" destroy-on-close append-to-body>
      <div class="dialog-wrapper">
        <real-time-chart v-if="showRealTimeChartVisible" :indicatorName="indicatorItemsChartForm.indicatorName" :resourceId="settingData.resourceId" :itemName="indicatorItemsChartForm.itemName" :unit="indicatorItemsChartForm.unit" :keyValue="indicatorItemsChartForm.keyValue" :alias="indicatorItemsChartForm.alias"/>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="primary" @click="showRealTimeChartVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import HistoryChart from "./historyChart.vue";
   import RealTimeChart from "./realTimeChart.vue";

   export default {
    name: 'tableChart',
    components: {
      HistoryChart,
      RealTimeChart
    },
    props: {
      settingData: {
        type: Object
      }
    },
    data() {
      return {
        form: null,
        indicatorTableConfig: {
          selectMode: false,
          columns:[
            { name: 'arrow', label: "", type: 'expand', sortable: false, width:50 },
            { name: "name", label: "采集指标标识", width:100},
            { name: "label", label: "采集指标名称", width:100, type:"template" },
            { name: "interval", label: "采集频率", type: 'enum', enum: 'monitor_sampling_interval', width:80},
            { name: "type", label: "指标分类", type: 'enum', enum: 'monitor_indicator_type', width:80},
            { name: "intervalTime", label: "最近采集时间", type: Date, width:120}
          ],
          tableHeight: undefined,
          sort: { column: 'intervalTime',order: 'desc'},
          stripe: false
        },
        indicatorPage: [],
        indicatorItemsTableConfig: {
          selectMode: false,
          columns: [
            { name: "name", label: "指标项标识", width: 100 },
            { name: "label", label: "指标项名称", width: 100 },
            { name: "unit", label: "单位", width: 60, widthFixed:true },
            { name: "preValue", label: "上一次取值", width: 100 },
            { name: "lastValue", label: "最近采集值", width: 100 },
          ],
          operation: {
            width: 80,
            actions: [
              { label: "历史数据", icon: "&#xe633;", act: this.showHistoryChart },
              { label: "实时数据", icon: "&#xe632;", act: this.showRealTimeChart }
            ]
          },
          sort: {},
          stripe: false
        },
        indicatorItemsChartForm: {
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
        this.indicatorPage = [
          {
              "name": "sw_devPerf",
              "interval": 300,
              "id": 75,
              "label": "设备性能",
              "type": "struct",
              "items": [
                  {
                      "unit": "%",
                      "name": "cpuUsage",
                      "dict": "",
                      "label": "CPU使用率"
                  },
                  {
                      "unit": "%",
                      "name": "memUsage",
                      "dict": "",
                      "label": "内存使用率"
                  },
                  {
                      "unit": "Byte",
                      "name": "memTotal",
                      "dict": "",
                      "label": "内存总数"
                  }
              ],
              "value": [
                  {
                      "unit": {
                          "cpuUsage": "%",
                          "memUsage": "%",
                          "memTotal": "Byte"
                      },
                      "componentId": null,
                      "data": {
                          "cpuUsage": "20.2",
                          "memUsage": "39",
                          "memTotal": "245240000"
                      },
                      "time": 1694574149910,
                      "preData": {
                          "cpuUsage": "6.1",
                          "memUsage": "39",
                          "memTotal": "245240000"
                      }
                  }
              ],
              "itemPage": [
                  {
                      "indicatorName": "sw_devPerf",
                      "indicatorLabel": "设备性能",
                      "name": "cpuUsage",
                      "label": "CPU使用率",
                      "unit": "%",
                      "preValue": "6.1",
                      "lastValue": "20.2"
                  },
                  {
                      "indicatorName": "sw_devPerf",
                      "indicatorLabel": "设备性能",
                      "name": "memUsage",
                      "label": "内存使用率",
                      "unit": "%",
                      "preValue": "39",
                      "lastValue": "39"
                  },
                  {
                      "indicatorName": "sw_devPerf",
                      "indicatorLabel": "设备性能",
                      "name": "memTotal",
                      "label": "内存总数",
                      "unit": "Byte",
                      "preValue": "245240000",
                      "lastValue": "245240000"
                  }
              ]
          }
        ]
        this.orderColName != null && this.orderPage(this.orderColName, this.orderRank)
        this.$nextTick(() => {
          const tableHeight = document.querySelector('.wd-table-content').clientHeight
          this.indicatorTableConfig.tableHeight = tableHeight
        })
      },
      sortChange(sort) {
        if(!sort) {
          return
        }
        this.orderColName = sort.column
        this.orderRank = sort.order
        this.orderPage(this.orderColName, this.orderRank)
      },
      orderPage(orderColName, orderRank) {
        if(this.indicatorPage.length > 0) {
          this.indicatorPage.sort((a, b) => {
            if(orderRank === 'desc') {
              if(Number.isNaN(b[orderColName])) {
                return b[orderColName] - a[orderColName]
              } else {
                return (b[orderColName] + '').localeCompare(a[orderColName] + '')
              }
            } else {
              if(Number.isNaN(a[orderColName])) {
                return a[orderColName] - b[orderColName]
              } else {
                return (a[orderColName] + '').localeCompare(b[orderColName] + '')
              }
            }
          })
        } 
      },
      showHistoryChart(row) {
        this.indicatorItemsChartForm.indicatorName = row.indicatorName
        this.indicatorItemsChartForm.itemName = row.name
        this.indicatorItemsChartForm.itemLabel = row.label
        this.indicatorItemsChartForm.unit = row.unit
        this.indicatorItemsChartForm.keyValue = row.keyValue
        this.indicatorItemsChartForm.alias = row.keyValue != null && row.keyValue != ''? row.indicatorLabel + '-' + row.label + '-' + row.keyValue: row.indicatorLabel + '-' + row.label
        this.showHistoryChartVisible = true
      },
      showRealTimeChart(row) {
        this.indicatorItemsChartForm.indicatorName = row.indicatorName
        this.indicatorItemsChartForm.itemName = row.name
        this.indicatorItemsChartForm.itemLabel = row.label
        this.indicatorItemsChartForm.unit = row.unit
        this.indicatorItemsChartForm.keyValue = row.keyValue
        this.indicatorItemsChartForm.alias = row.keyValue != null && row.keyValue != ''? row.indicatorLabel + '-' + row.label + '-' + row.keyValue: row.indicatorLabel + '-' + row.label
        this.showRealTimeChartVisible = true
      },
    },
  }
</script>
<style lang="scss" scoped>
  .table-container {
    width: 900px;
    height: 356px;
    padding-left: 8px;
    padding-right: 8px;
    padding-top: 8px;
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
        border: 1px solid var(--static-table-wrapper-border-color);
        ::v-deep .static-table-wrapper .el-table__expanded-cell[class*=cell] {
          padding: 8px 8px 8px 47px;
        }
        .collction-select {
          display: flex;
          border: 1px solid var(--static-table-wrapper-border-color);;
          border-bottom: 0 none;
          padding-top: 4px;
          padding-bottom: 4px;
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