<template>
  <div class="table-container">
    <div class="wd-table-wrapper">
      <div class="wd-table-content" ref="wd-table-content">
        <hite-static-table ref="indicatorTable" :value="indicatorPage" :config="indicatorTableConfig"
          @sortChange="sortChange" @expand-change="expandChange" @rowClick="toggleRowExpansion">
          <template v-slot:expand="expand">
            <div :id="'expand-row-parent' + expand.row.name">
              <div :class="['expand-content', {'expand-content-absolute': expand.row.zoom}]"
                :id="'expand-row' + expand.row.name">
                <div class="expand-left"
                  v-if="dashboardMetaId != null">
                  <span class="expand-left-btn" @click="zoomExpand(expand.row)">
                    <i class="iconfont zoom" :title="expand.row.zoom? '缩小': '放大'">{{ expand.row.zoom? '&#xe6ac;':
                      '&#xe6ab;' }}</i>
                  </span>

                </div>
                <div class="expand-right" :style="'margin-left:' + (dashboardMetaId == null? '47px': 0)">
                  <div class="collction-select" v-if="expand.row.type === 'collection'">
                    <i class="iconfont change-table" title="表格展示切换"
                      @click="changeCollctionShowType(expand.row)">&#xe6e3;</i>
                    <hite-radio-group class="change-table-radio-group" v-if="expand.row.showType"
                      v-model="expand.row.valueType"
                      :options="[{value: 'preValue', label:'上一次取值'},{value: 'lastValue', label:'最近采集值'}]"
                      @change="valueTypeChange(expand.row)" />
                    <template v-if="!expand.row.showType">
                      <span class="title">键值</span>
                      <div class="select-btn">
                        <hite-select v-if="expand.row.hasOwnProperty('value')" v-model="expand.row.componentId" :options="expand.row.keyOptions" placeholder="请选择"
                                    @change="keyValueChange(expand.row)"></hite-select>
                      </div>
                    </template>
                  </div>
                  <div :ref="'expand-right-table-wrapper' + expand.row.name"
                    :class="['expand-right-table-wrapper', {'expand-right-table-wrapper-adaptive': expand.row.zoom}]">
                    <template v-if="refreshTable">
                      <hite-static-table :ref="'indicatorItemsTable' + expand.row.name" :config="indicatorItemsTableConfig"
                        v-model="expand.row.itemPage" no-hover v-if="!expand.row.showType">
                        <template v-slot:row="scope">
                          <template v-if="scope.column.name == 'preValue'">
                            <hite-tooltip effect="dark" placement="top"
                              :content="__formatDiff(scope.row.preValue * 10)+''"
                              v-if="isTargetUptime({ row: scope.row })"
                            >
                            <span class="key-col-data">
                              {{ __formatDiff(scope.row.preValue * 10) }}
                            </span>
                          </hite-tooltip>
                          <hite-tooltip effect="dark" placement="top"
                            :content="__formatDiffMs(scope.row.preValue)+''"
                            v-else-if="isTimeUnit({ row: scope.row })"
                          >
                            <span class="key-col-data">
                              {{ __formatDiffMs(scope.row.preValue) }}
                            </span>
                          </hite-tooltip>
                          <hite-tooltip effect="dark" placement="top"
                              :content="scope.row.dataType != 'string' && scope.row.dataType != 'enum' && !scope.row.isKey && scope.row.dataType != 'timetick' && scope.row.preValue != null && scope.row.preValue !== ''? changeUnit(scope.row.preValue, scope.row): scope.row.preValue != null && scope.row.preValue !== ''? scope.row.preValue: '--'"
                              v-else>
                              <span class="key-col-data">
                                {{ scope.row.dataType != 'string' && scope.row.dataType != 'enum' && !scope.row.isKey &&
                                scope.row.dataType != 'timetick' && scope.row.preValue != null && scope.row.preValue !==
                                ''? changeUnit(scope.row.preValue, scope.row): scope.row.preValue != null &&
                                scope.row.preValue !== ''? scope.row.preValue: '--' }}
                              </span>
                            </hite-tooltip>
                          </template>
                          <template v-if="scope.column.name == 'lastValue'">
                            <hite-tooltip effect="dark" placement="top"
                              :content="__formatDiff(scope.row.lastValue * 10)+''"
                              v-if="isTargetUptime({ row: scope.row })"
                            >
                              <span class="key-col-data">
                                {{ __formatDiff(scope.row.lastValue * 10) }}
                              </span>
                            </hite-tooltip>
                            <hite-tooltip effect="dark" placement="top"
                              :content="__formatDiffMs(scope.row.lastValue)+''"
                              v-else-if="isTimeUnit({ row: scope.row })"
                            >
                              <span class="key-col-data">
                                {{ __formatDiffMs(scope.row.lastValue) }}
                              </span>
                            </hite-tooltip>
                            <hite-tooltip effect="dark" placement="top"
                              :content="scope.row.dataType != 'string' && scope.row.dataType != 'enum' && !scope.row.isKey && scope.row.dataType != 'timetick' && scope.row.lastValue != null && scope.row.lastValue !== ''? changeUnit(scope.row.lastValue, scope.row): scope.row.lastValue != null && scope.row.lastValue !== ''? scope.row.lastValue: '--'"
                              v-else>
                              <span class="key-col-data">
                                {{ scope.row.dataType != 'string' && scope.row.dataType != 'enum' && !scope.row.isKey &&
                                scope.row.dataType != 'timetick' && scope.row.lastValue != null && scope.row.lastValue
                                !== ''? changeUnit(scope.row.lastValue, scope.row): scope.row.lastValue != null &&
                                scope.row.lastValue !== ''? scope.row.lastValue: '--' }}
                              </span>
                            </hite-tooltip>
                          </template>
                          <template v-if="scope.column.name == 'operation'">
                            <!-- <i class="iconfont" title="历史数据"
                              style="width: 16px; height: 16px; font-size: 16px; color: #39ADFF; cursor: pointer;"
                              @click="showHistoryChart(scope.row)"
                              v-if="scope.row.dataType != 'string' && scope.row.dataType != 'enum' && !scope.row.isKey && scope.row.dataType != 'timetick' && (scope.row.indicatorName != 'host_info' || (scope.row.indicatorName == 'host_info' && scope.row.itemName != 'uptime')) && (scope.row.indicatorName != 'system' || (scope.row.indicatorName == 'system' && scope.row.itemName != 'upTime'))">&#xe633;</i>
                            <i class="iconfont" title="实时数据"
                              style="width: 16px; height: 16px; font-size: 16px; color: #39ADFF; cursor: pointer;"
                              @click="showRealTimeChart(scope.row)"
                              v-if="scope.row.dataType != 'string' && scope.row.dataType != 'enum' && !scope.row.isKey && scope.row.dataType != 'timetick' && scope.row.indicatorName != 'ip_status' && scope.row.indicatorName != 'dev_status' && settingData.resourceClass != 'Link' && settingData.resourceClass != 'PhysicalLink' && (scope.row.indicatorName != 'host_info' || (scope.row.indicatorName == 'host_info' && scope.row.itemName != 'uptime'))  && (scope.row.indicatorName != 'system' || (scope.row.indicatorName == 'system' && scope.row.itemName != 'upTime'))">&#xe632;</i> -->
                            <i class="iconfont" title="图表数据"
                              style="width: 16px; height: 16px; font-size: 16px; color: #39ADFF; cursor: pointer;"
                              @click="handleChartCellClick({ row: scope.row, column: scope.column, parent: expand.row   })"
                              v-if="showChartTableBtn(scope.row, expand.row)">&#xe632;</i>
                          </template>
                        </template>
                      </hite-static-table>
                      <hite-static-table ref="indicatorItemsKeysTable"
                        :config="expand.row.indicatorItemsKeysTableConfig" v-model="expand.row.indicatorItemsKeysPage"
                        no-hover v-else>
                        <template v-slot:row="scope">
                          <template v-if="scope.column.name !== 'keyValue'">
                            <hite-tooltip effect="dark" placement="top"
                              :content="__formatDiff(scope.row[scope.column.name] * 10)+''"
                              v-if="isTargetUptime({ row: scope.row })">
                              <span class="key-col-data">
                                {{ __formatDiff(scope.row[scope.column.name] * 10) }}
                              </span>
                            </hite-tooltip>
                            <hite-tooltip effect="dark" placement="top"
                                          :content="scope.row[scope.column.name]"
                                          v-else-if="scope.column.dataType == 'boolean'">
                              <span class="key-col-data">
                                {{ scope.row[scope.column.name]}}
                              </span>
                            </hite-tooltip>
                            <hite-tooltip effect="dark" placement="top"
                              :content="scope.column.dataType != 'string' && scope.column.dataType != 'enum' && !scope.column.isKey && scope.column.dataType != 'timetick' && scope.row[scope.column.name] != null && scope.row[scope.column.name] !== ''? changeUnitKey(scope.row[scope.column.name], scope.column)+'': scope.row[scope.column.name] != null && scope.row[scope.column.name] !== ''? scope.row[scope.column.name]+'': '--'"
                              v-else>
                              <span :class="['key-col-data',{'blue-link': beforeShowChartTable({row: scope.row,column: scope.column,parent: expand.row})}]"
                                @click="showChartTableClick({row:scope.row, column:scope.column, parent:expand.row})">
                                {{ scope.column.dataType != 'string' && scope.column.dataType != 'enum' &&
                                !scope.column.isKey && scope.column.dataType != 'timetick' &&
                                scope.row[scope.column.name] != null && scope.row[scope.column.name] !== ''?
                                changeUnitKey(scope.row[scope.column.name], scope.column)+'':
                                scope.row[scope.column.name] != null && scope.row[scope.column.name] !== ''?
                                scope.row[scope.column.name]+'': '--' }}
                              </span>
                            </hite-tooltip>
                          </template>
                        </template>
                      </hite-static-table>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </hite-static-table>
      </div>
    </div>
    <!-- <hite-dialog title="历史数据" :visible.sync="showHistoryChartVisible" width="900px"
      @close="showHistoryChartVisible = false">
      <div class="dialog-wrapper">
        <history-chart v-if="showHistoryChartVisible" :data="indicatorItemsChartForm"
          :frequency="this.settingData.frequency" @isBusy="isBusy" />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="showHistoryChartVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="实时数据" :visible.sync="showRealTimeChartVisible" width="900px"
      @close="showRealTimeChartVisible = false">
      <div class="dialog-wrapper">
        <real-time-chart v-if="showRealTimeChartVisible" :data="indicatorItemsChartForm" @isBusy="isBusy" />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="showRealTimeChartVisible = false">确定</hite-button>
      </div>
    </hite-dialog> -->
    <hite-dialog title="图表数据" :visible.sync="showChartTableVisible" width="900px"
      @close="closeChartTable">
      <div class="dialog-wrapper">
        <el-radio-group class="now-and-past-panel" v-model="showChartType" @change="changeChartType">
          <el-radio v-if="albeToShowHistory({ parentRow: chartTableParentRow })" label="history">历史数据</el-radio>
          <el-radio v-if="albeToShowRealTime({ parentRow: chartTableParentRow })" label="real">实时数据</el-radio>
        </el-radio-group>
        <history-chart v-if="showHistoryChartVisible && showChartType === 'history' && albeToShowHistory({ parentRow: chartTableParentRow })" :data="indicatorItemsChartForm"
          :frequency="this.settingData.frequency" @isBusy="isBusy" />
        <real-time-chart v-if="showRealTimeChartVisible && showChartType === 'real' && albeToShowRealTime({ parentRow: chartTableParentRow })" :data="indicatorItemsChartForm"
          @isBusy="isBusy" @close="closeChartTable" />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeChartTable">确定</hite-button>
      </div>
    </hite-dialog>

    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency"
      @beep="repaintTable"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>

<script>
import { cloneDeep } from "lodash";
import { getObject, sortTime } from "@/utils/index";
import widgetService from '@/api/home/widget/widgetService.js';
import HistoryChart from "./historyChart.vue";
import RealTimeChart from "./realTimeChart.vue";
import errNotice from "@/app/home/components/err-notice/index.vue"
import metricsService from "@/api/monitor/metricsService.js"
import { isTargetUptime } from "@/app/home/dashboard/utils/index";
import { isTimeUnit } from "./utils/index";

const maxChildTableHeight = 300;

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
    },
    dashboardMetaId: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      form: null,
      isBeeper: false,
      indicatorTableConfig: {
        selectMode: false,
        // hideExpand: true,
        columns: [
          {name: 'arrow', label: "", type: 'expand', sortable: false},
          {
            name: "label",
            label: "采集指标名称",
            width: 130,
          },
          {name: "name", label: "采集指标标识", width: 123},
          {
            name: "interval",
            label: "采集频率",
            type: 'enum',
            enum: 'monitor_sampling_interval',
            width: 80,
          },
          {name: "type", label: "指标分类", type: 'enum', enum: 'monitor_indicator_type', width: 110, widthFixed: true},
          {
            name: "collectorTime",
            label: "最近采集时间",
            type: Date,
            width: 180,
            widthFixed: true,
            sortMethod: (a, b, type) => {
              return sortTime({ type, a, b, key: "collectorTime" });
            },
          },
        ],
        tableHeight: undefined,
        sort: {column: 'collectorTime', order: 'desc'},
      },
      expandRows: [],
      indicatorPage: [],
      indicatorItemsTableConfig: {
        selectMode: false,
        columns: [
          {name: "label", label: "指标项名称", width: 130},
          {name: "itemName", label: "指标项标识", width: 123},
          {name: "preValue", label: "上一次取值", width: 100, type: "template"},
          {name: "lastValue", label: "最近采集值", width: 100, type: "template"},
          {name: "operation", label: "操作", width: 80, widthFixed: true, type: "template"}
        ],
        height: maxChildTableHeight,
        tableHeight: undefined,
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
        alias: '',
        componentId: null,
      },
      showHistoryChartVisible: false,
      showRealTimeChartVisible: false,
      showChartTableVisible: false,
      showChartType: 'history',
      chartTableRow: null,
      chartTableParentRow: null,
      orderColName: null,
      orderRank: null,
      isUseInDialog: false,
      refreshTable: true,
      notShowName: ["cs_tcp_connect"]
    }
  },
  created() {
    this.isUseInDialog = this.checkDialogContext();
  },
  mounted() {
    this.init()
  },
  methods: {
    isTimeUnit,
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
            item.zoom = false
            return item;
          });
          this.orderColName != null && this.orderPage(this.orderColName, this.orderRank)

          this.expandRows.forEach(row => {
            let expandRow = this.indicatorPage.find(r=>r.id===row.id);

            if (row.valueType) {
              this.$set(expandRow, 'valueType', row.valueType)
            }

            if(expandRow) {
              if(expandRow.type === 'collection') {
                this.$set(expandRow, 'showType', true)
              } else {
                this.$set(expandRow, 'showType', false)
              }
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

        const newItem = {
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
        };

        const targetOriginalValue = row.value.find((item) => item.componentId === row.componentId);

        if (targetOriginalValue) {
          newItem.keyValue = targetOriginalValue.componentId;
          newItem.keyLabel = targetOriginalValue.componentLabel;
        }

        return newItem;
      }))
    },
    showHistoryChart({ row, parent }) {
      const isMultiInstance = this.expandRows[0]?.showType;
      this.indicatorItemsChartForm.resourceClass = row.resourceClass
      this.indicatorItemsChartForm.resourceId = row.resourceId
      this.indicatorItemsChartForm.indicatorId = row.indicatorId
      this.indicatorItemsChartForm.indicatorName = row.indicatorName
      this.indicatorItemsChartForm.itemName = row.itemName
      this.indicatorItemsChartForm.alias = row.keyValue != null && row.keyValue != '' ? row.indicatorLabel + '-' + row.label + '-' + row.keyLabel : row.indicatorLabel + '-' + row.label
      this.indicatorItemsChartForm.unit = row.unit
      if (isMultiInstance) {
        this.indicatorItemsChartForm.keyValue = row.keyValue
      } else {
        this.indicatorItemsChartForm.keyValue = parent.componentId
      }
      this.showHistoryChartVisible = true
    },
    showRealTimeChart({ row, parent }) {
      const isMultiInstance = this.expandRows[0]?.showType;
      this.indicatorItemsChartForm.resourceClass = row.resourceClass
      this.indicatorItemsChartForm.resourceId = row.resourceId
      this.indicatorItemsChartForm.indicatorId = row.indicatorId
      this.indicatorItemsChartForm.indicatorName = row.indicatorName
      this.indicatorItemsChartForm.itemName = row.itemName
      this.indicatorItemsChartForm.alias = row.keyValue != null && row.keyValue != '' ? row.indicatorLabel + '-' + row.label + '-' + row.keyLabel : row.indicatorLabel + '-' + row.label
      this.indicatorItemsChartForm.unit = row.unit
      if (isMultiInstance) {
        this.indicatorItemsChartForm.keyValue = row.keyValue
      } else {
        this.indicatorItemsChartForm.keyValue = parent.componentId
      }
      this.indicatorItemsChartForm.lastValue = row.lastValue
      this.indicatorItemsChartForm.lastTime = row.lastTime
      this.showRealTimeChartVisible = true
    },
    beforeShowChartTable({row, column, parent}) {
      if (this.notShowName.includes(column.indicatorName)) {
        return false;
      }
      //想不出好名字，这个函数是要做数据格式转换和校验
      let newRow = {
        resourceClass: column.resourceClass,
        resourceId: column.resourceId,
        indicatorId: parent.id,
        indicatorName: parent.name,
        indicatorLabel: parent.label,
        label: column.label,
        itemName: column.itemName,
        itemLabel: '',
        unit: column.unit,
        keyValue: row.keyValue,
        keyLabel: row.keyLabel,
        dataType: column.dataType,
        isKey: column.isKey,
      }
      if (!this.showChartTableBtn(newRow, parent)) {
        return false;
      }

      if (parent.keyOptions && parent.keyOptions.length > 0) {
        const option = parent.keyOptions.find(v => v.value === row.keyValue);
        if (option) {
          newRow.keyValue = option.value;
          newRow.keyLabel = option.label;
        }
      } else if (parent.value && parent.value.length > 0) {
        const option = parent.value.find(v => v.componentId === row.keyValue);
        if (option) {
          newRow.keyValue = option.componentId;
          newRow.keyLabel = option.componentLabel;
        }
      }

      return newRow;
    },
    // 如果是持久化指标，显示历史数据，否则显示实时数据
    albeToShowHistory(args = {}) {
      const { parentRow } = args;
      return parentRow && parentRow.persistence;
    },
    // 是否展示实时图表
    albeToShowRealTime(args = {}) {
      // 单实例指标，才显示实时数据
      const { parentRow } = args;
      return parentRow && parentRow.type === "struct";
    },
    showChartTableClick({row, column, parent}) {
      const newRow = this.beforeShowChartTable({row, column, parent});
      if(newRow) {
        this.showChartTable({ row: newRow, parent });
      }
    },
    showChartTable({ row, parent }) {
      row = cloneDeep(row);

      this.showChartTableVisible = true;
      this.chartTableRow = row;
      this.chartTableParentRow = parent;

      // 如果是持久化指标，显示历史数据，否则显示实时数据
      if (this.albeToShowHistory({ parentRow: parent })) {
        this.showChartType = "history";
        this.showHistoryChart({ row, parent });
      } else if (this.albeToShowRealTime({ parentRow: parent })) {
        this.showChartType = "real";
        this.showRealTimeChart({ row, parent });
      } else {
        this.$warn("请在性能监控规则的高级设置中开启历史记录!");
      }
    },
    handleChartCellClick({ row, parent }) {
      const newRow = { ...row };

      if (parent.keyOptions && parent.keyOptions.length > 0) {
        const option = parent.keyOptions.find(v => v.value === newRow.keyValue);
        if (option) {
          newRow.keyValue = option.value;
          newRow.keyLabel = option.label;
        }
      } else if (parent.value && parent.value.length > 0) {
        const option = parent.value.find(v => v.componentId === newRow.keyValue);
        if (option) {
          newRow.keyValue = option.componentId;
          newRow.keyLabel = option.componentLabel;
        }
      }

      this.showChartTable({ row: newRow, parent });
    },
    closeChartTable() {
      this.showChartTableVisible = false;
      this.showChartType = 'history';
    },
    changeChartType(val) {
      this.showChartType = val;
      switch(val) {
        case "history":
          this.showHistoryChart({ row: this.chartTableRow, parent: this.chartTableParentRow });
          break;
        case "real":
          this.showRealTimeChart({ row: this.chartTableRow, parent: this.chartTableParentRow });
          break;
      }
    },
    showChartTableBtn(row, parent) {
      if (this.notShowName.includes(row.indicatorName)) {
        return false;
      }
      return this.showHistoryChartBtn(row, parent) || this.showRealTimeChartBtn(row, parent);
    },
    isTargetUptime({ row }) {
      return isTargetUptime({
        indicatorName: row.indicatorName,
        itemName: row.itemName,
      });
    },
    showHistoryChartBtn(row, parent) {
      const isNotStringDataType = row.dataType != "string";
      const isNotEnumDataType = row.dataType != "enum";
      const isNotKey = !row.isKey;
      const isNotTimetickDataType = row.dataType != "timetick";
      const isNotTargetUptime = !this.isTargetUptime({ row });

      return (
        isNotStringDataType &&
        isNotEnumDataType &&
        isNotTimetickDataType &&
        isNotKey &&
        isNotTargetUptime &&
        this.albeToShowHistory({ parentRow: parent })
      );
    },
    showRealTimeChartBtn(row, parent) {
      const isNotStringDataType = row.dataType != "string";
      const isNotEnumDataType = row.dataType != "enum";
      const isNotTimetickDataType = row.dataType != "timetick";
      const isNotKey = !row.isKey;
      const isNotIpStatusIndic = row.indicatorName != "ip_status";
      const isNotDevStatusIndic = row.indicatorName != "dev_status";
      const isNotLinkMeta = this.settingData.resourceClass != "Link";
      const isNotPhysicalLinkMeta = this.settingData.resourceClass != "PhysicalLink";
      const isNotTargetUptime = !this.isTargetUptime({ row });

      return (
        isNotStringDataType &&
        isNotEnumDataType &&
        isNotTimetickDataType &&
        isNotKey &&
        isNotIpStatusIndic &&
        isNotDevStatusIndic &&
        isNotLinkMeta &&
        isNotPhysicalLinkMeta &&
        isNotTargetUptime &&
        this.albeToShowRealTime({ parentRow: parent })
      );
    },
    loadExpandData(row) { //加载row行的展开数据
      this.$emit('isBusy', true)
      metricsService.getLatestSamplingValue(this.settingData.resourceId, row.name).then(res => {
        if (res.status === 200) {
          const values = res.data[row.name]
          this.$set(row, 'value', values)
          if (row.type === 'collection') {
            this.$set(row, 'indicatorItemsKeysPage', [])
            this.$set(row, 'indicatorItemsKeysTableConfig', {
              selectMode: false,
              columns: [
                {name: "keyValue", label: "键值", width: 200, widthFixed:true},
              ],
              height: maxChildTableHeight,
              sort: {},
            })
          }
          if (values && values.length > 0) {
            if (row.type === 'collection') { // 多实例
              if (row.componentId == null) {
                this.$set(row, 'componentId', values[0].componentId)
              }
              console.log('value',values[0]);

              row.keyOptions = values.map(v => ({
                label: v.componentId,
                value: v.componentId
              }))
              if (row.items && row.items.length > 0) {
                row.items.forEach(item => {
                  row.indicatorItemsKeysTableConfig.columns.push({
                    name: item.name,
                    label: item.label,
                    width: 100,
                    resourceClass: this.settingData.resourceClass,
                    resourceId: this.settingData.resourceId,
                    indicatorId: item.id,
                    indicatorName: values[0].indicator,
                    itemName: item.name,
                    unit: item.unit,
                    dataType: item.dataType,
                    isKey: item.isKey,
                    type: 'template'
                  })
                })
              }
              row.value.forEach(v => {
                const vData = row.valueType == 'preValue'? v.preData: v.data
                const obj = { keyValue: v.componentId, keyLabel: v.componentLabel }
                if (row.items && row.items.length > 0) {
                  row.items.forEach(i => {
                    let val = vData[i.name]
                    if (i.dataType === 'enum' && i.dict != null && i.dict !== '') {
                      if(val != null && val !== '') {
                        const dictionaryCache = this.$store.getters.dictionaryInfo
                        const options = dictionaryCache[i.dict].options
                        for (let option of options) {
                          const enumValue = this.changeType(dictionaryCache[i.dict], option.value)
                          if (val === enumValue) {
                            val = option.label
                          }
                        }
                      }
                    }
                    obj[i.name] = val
                  })
                }
                row.indicatorItemsKeysPage.push({
                  ...obj
                })
              })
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
            row.keyOptions = []
            if (row.type === 'collection') {
              if (row.items && row.items.length > 0) {
                row.items.forEach(item => {
                  row.indicatorItemsKeysTableConfig.columns.push({
                    name: item.name,
                    label: item.label,
                    width: 100,
                    resourceClass: this.settingData.resourceClass,
                    resourceId: this.settingData.resourceId,
                    indicatorId: item.id,
                    indicatorName: item.name,
                    itemName: item.name,
                    unit: item.unit,
                    dataType: item.dataType,
                    isKey: item.isKey,
                    type: 'template'
                  })
                })
              }
            } else {
              this.$set(row, 'itemPage', [])
            }
          }
        } else {
          this.$refs.errNotice.open(res.message)
        }
        this.$emit('isBusy', false)
      })
    },
    refreshExpandedRow({ row }) {
      widgetService.queryWidgetByName.call(this, 'latest_sampling', {
        resourceClass: this.settingData.resourceClass,
        resourceId: this.settingData.resourceId,
        config: this.settingData,
        indicator: this.settingData.indicator.join(','),
      }).then(res => {
        if (res.status == 200) {
          const list = res.data.map((item) => {
            item.selectClass = this.settingData.resourceClass;
            // 保持zoom状态
            item.zoom = row.zoom
            return item;
          });

          const newRow = list.find(item => item.id === row.id);
          const oldRow = this.indicatorPage.find(item => item.id === row.id);

          if (newRow && oldRow) {
            Object.keys(newRow).forEach((key) => {
              this.$set(oldRow, key, newRow[key]);
            });
          }
        }
      })
    },
    expandChange(row, expandedRows) {
      this.expandRows = expandedRows;
      if(!Reflect.has(row, 'showType')) {
        if(row.type === 'collection') {
          this.$set(row, 'showType', true)
        } else {
          this.$set(row, 'showType', false)
        }
      } else {
        if(row.type === 'collection') {
          row.showType = true
        } else {
          row.showType = false
        }
      }
      if(!Reflect.has(row, 'valueType')) {
        this.$set(row, 'valueType', 'lastValue')
      } else {
        row.valueType = 'lastValue'
      }
      const index = expandedRows.findIndex(er => er.id == row.id)
      if (index >= 0) {
        this.refreshExpandedRow({ row });
        this.loadExpandData(row)
      }

      setTimeout(() => {
        this.indicatorPage.forEach(item => {
          this.$refs['indicatorItemsTable' + item.name]?.$refs.table.doLayout()
        })
      }, 60);
    },
    toggleRowExpansion(row) {
      this.$refs.indicatorTable.toggleRowExpansion(row)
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
    changeUnit(value, row) {
      const fixed = this.__getDecimalPlaces({num: value})
      return this.__indicatoItemFormatUnit({indicatorName: row.indicatorName, fixed, itemName: row.itemName, value: value, unit: row.unit})
    },
    changeUnitKey(value, column) {
      return this.__indicatoItemFormatUnitNumber({indicatorName: column.indicatorName, itemName: column.itemName, value: value, unit: column.unit})
    },
    changeCollctionShowType(row) {
      row.showType = !row.showType
      if(row.showType) {
        return
      }
      if (row.items && row.items.length > 0) {
        this.$set(row, 'itemPage', row.items.map(i => {
          let preValue = row.value?.[0]?.preData?.[i.name]
          let lastValue = row.value?.[0]?.data?.[i.name]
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

          const newItem = {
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
            isKey: i.isKey,
          };

          const targetOriginalValue = row.value.find((item) => item.componentId === row.componentId);

          if (targetOriginalValue) {
            newItem.keyValue = targetOriginalValue.componentId;
            newItem.keyLabel = targetOriginalValue.componentLabel;
          }

          return newItem;
        }))
      } else {
        this.$set(row, 'itemPage', [])
      }
    },
    // 更新对应展开行的 valueType，使其在刷新时生效
    updateValueTypeInExpanedRows({ row }) {
      const targetExpandedRow = this.expandRows.find(er => er.id == row.id);

      if (targetExpandedRow) {
        targetExpandedRow.valueType = row.valueType;
      }
    },
    valueTypeChange(row) {
      this.updateValueTypeInExpanedRows({ row });

      row.indicatorItemsKeysTableConfig.columns = [
        {name: "keyValue", label: "键值", width: 200, widthFixed: true},
      ]
      row.items.forEach(item => {
        row.indicatorItemsKeysTableConfig.columns.push({
          name: item.name,
          label: item.label,
          width: 100,
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          indicatorId: item.id,
          indicatorName: item.name,
          itemName: item.name,
          unit: item.unit,
          dataType: item.dataType,
          isKey: item.isKey,
          type: 'template'
        })
      })
      row.indicatorItemsKeysPage = []

      if (!row.value || row.value.length === 0) {
        return
      }

      row.value.forEach(v => {
        const vData = row.valueType == 'preValue'? v.preData: v.data
        const obj = { keyValue: v.componentId, keyLabel: v.componentLabel }
        row.items.forEach(i => {
          if (!vData) {
            return
          }
          let val = vData[i.name]
          if (i.dataType === 'enum' && i.dict != null && i.dict !== '') {
            if(val != null && val !== '') {
              const dictionaryCache = this.$store.getters.dictionaryInfo
              const options = dictionaryCache[i.dict].options
              for (let option of options) {
                const enumValue = this.changeType(dictionaryCache[i.dict], option.value)
                if (val === enumValue) {
                  val = option.label
                }
              }
            }
          }
          obj[i.name] = val
        })
        row.indicatorItemsKeysPage.push({
          ...obj
        })

      })
    },
    zoomExpand(row) {
      row.zoom = !row.zoom
      const ele = document.querySelectorAll('#expand-row' + row.name)
      if(ele && ele.length > 0) {
        ele.forEach(e => {
          e.parentNode.removeChild(e)
        })
      }
      this.refreshTable = false
      this.$nextTick(() => {
        if(row.zoom) {
          let dashboardContainer = null
          if(this.settingData && this.settingData.resourceId != null) {
            dashboardContainer = document.querySelector('#performance-detail' + this.settingData.resourceId)
          }
          if(!dashboardContainer) {
            dashboardContainer = document.querySelector('#dm'+ this.dashboardMetaId)
          }
          dashboardContainer.appendChild(ele[0])
        } else {
          const gridItem = document.querySelector('#expand-row-parent' + row.name)
          gridItem.appendChild(ele[0])
        }
        this.$nextTick(() => {
          if(row.zoom) {
            const expandRightTableWrapper = this.$refs['expand-right-table-wrapper' + row.name]
            if(expandRightTableWrapper) {
              const tableHeight = expandRightTableWrapper.offsetHeight
              this.indicatorItemsTableConfig.tableHeight = tableHeight
              this.indicatorItemsTableConfig.height = undefined
              if(row.type === 'collection') {
                row.indicatorItemsKeysTableConfig.tableHeight = tableHeight
                row.indicatorItemsKeysTableConfig.height = undefined
              }
            }
          } else {
            this.indicatorItemsTableConfig.tableHeight = undefined
            this.indicatorItemsTableConfig.height = maxChildTableHeight
            if(row.type === 'collection') {
              row.indicatorItemsKeysTableConfig.tableHeight = undefined
              row.indicatorItemsKeysTableConfig.height = maxChildTableHeight
            }
          }
          this.refreshTable = true
        })
      })
    }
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
  position: relative;

  .wd-table-wrapper {
    height: 100%;
    border: 1px solid transparent;
    display: flex;
    flex-direction: column;
    position: relative;

    .wd-table-content {
      flex: 1;
      overflow: hidden;
      .key-col-data {
        display: inline-block;
        width: 100%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      ::v-deep .static-table-container > .table-wrapper > .static-table-wrapper .el-table__expanded-cell[class*=cell] {
        padding: 8px 8px 8px 0px;
      }
    }
  }
}

.blue-link {
  cursor: pointer;
  color: #39ADFF;
}

.now-and-past-panel {
  position: absolute;
  right: 10px;
  top: 53px;
  z-index: 99;
}
</style>
<style lang="scss">
.expand-content {
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  .expand-left {
    width: 47px;
    height: 36px;
    text-align: center;
    line-height: 36px;
    .expand-left-btn {
      padding: 8px;
      cursor: pointer;
      .zoom {
        color: #39ADFF;
      }
    }
  }
  .expand-right {
    flex: 1;
    overflow: hidden;
    height: 100%;
    display: flex;
    flex-direction: column;
    .collction-select {
      display: flex;
      padding-top: 4px;
      padding-bottom: 4px;
      line-height: 36px;
      background: var(--basic-bg-color);
      border: 1px solid var(--header-row-class-name-border-color);
      border-bottom: 0 none;

      .title {
        margin-right: 8px;
        white-space: nowrap;
        color: var(--basic-font-color);
        font-size: 14px;
        line-height: 36px;
      }

      .select-btn {
        width: 360px;
      }

      .change-table {
        width: 16px;
        height: 16px;
        font-size: 16px;
        color: #39ADFF;
        cursor: pointer;
        margin-left: 14px;
        margin-right: 8px;
        white-space: nowrap;
        font-size: 14px;
        line-height: 36px;
      }
      .change-table-radio-group {
        white-space: nowrap;
        font-size: 14px;
        line-height: 36px;
      }
    }
    .expand-right-table-wrapper {
      &.expand-right-table-wrapper-adaptive {
        flex: 1;
        overflow: hidden;
      }
    }
  }
}
.expand-content-absolute {
  width: 100%;
  height: 100%;
  position: absolute;
  left: 0;
  top: 0;
  z-index: 2999;
  // border: 1px solid var(--basic-border-color);
  background: var(--basic-bg-color);
  padding: 8px 8px 0 0px;
  .expand-left {
    width: 30px;
  }
}
</style>
