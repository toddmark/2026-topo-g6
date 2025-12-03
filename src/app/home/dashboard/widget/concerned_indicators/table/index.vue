<template>
  <div class="table-container">
    <div class="wd-table-wrapper" v-if="settingData.indicatorType == 'collection'">
      <div class="wd-table-content" ref="wd-table-content">
        <!-- 列表分页 -->
        <hite-static-table
          ref="multiTable"
          :value="pagableCopy.slice((tableConfig.pageNum - 1) * tableConfig.pageSize, tableConfig.pageNum * tableConfig.pageSize)"
          :config="tableConfig"
          @sortChange="pagableSortChange"
          @filter-change="filterChange"
          key="pagable"
          v-if="settingData.isPage && showTable"
        >
        </hite-static-table>
        <!-- 列表不分页 -->
        <hite-static-table
          ref="multiTable"
          :value="nopageCopy"
          :config="tableConfig"
          @sortChange="nopageSortChange"
          key="nopage"
          v-else-if="showTable"
        >
          <template v-slot:row="data">
            <!-- 需要换行的列 -->
            <template v-if="isWrapTextColumn({ column: data.column })">
              <hite-cell-tooltip class="wrap-cell-tooltip" :value="data.row[data.column.name]" />
            </template>
          </template>
        </hite-static-table>
      </div>
      <div class="pagination" v-if="settingData.isPage">
        <el-pagination
          @size-change="multiHandleSizeChange"
          @current-change="multiHandleCurrentChange"
          :current-page.sync="tableConfig.pageNum"
          small
          :page-sizes="pageSizes"
          :page-size="tableConfig.pageSize"
          layout="total, sizes, prev, pager, next"
          :total="tableConfig.total"
          popper-class="select_bottom"
        >
        </el-pagination>
      </div>
    </div>
    <main class="content" v-else>
      <table border="0" class="table">
        <tbody class="table-body">
          <template v-if="formData.length > 0">
            <tr class="tr" v-for="rowIndex in (settingData.layout == 1? formData.length: parseInt((formData.length + 1) / 2))" :key="rowIndex">
              <template v-if="settingData.layout == 1">
                <hite-tooltip effect="dark" :content="formData[rowIndex - 1].label" :disabled="formData[rowIndex - 1].label == null || formData[rowIndex - 1].label == ''" placement="top-start">
                  <th>{{ formData[rowIndex - 1].label }}</th>
                </hite-tooltip>
                <hite-tooltip effect="dark" :content="formData[rowIndex - 1].value+''" :disabled="formData[rowIndex - 1].value == null || formData[rowIndex - 1].value == ''" placement="top-start">
                  <td :colspan="3">
                    <span style="color: var(--basic-font-color)">{{ formData[rowIndex - 1].value }}</span>
                  </td>
                </hite-tooltip>
              </template>
              <template v-else>
                <hite-tooltip effect="dark" :content="formData[(rowIndex - 1) * 2].label" :disabled="formData[(rowIndex - 1) * 2].label == null || formData[(rowIndex - 1) * 2].label == ''" placement="top-start">
                  <th>{{ formData[(rowIndex - 1) * 2].label }}</th>
                </hite-tooltip>
                <hite-tooltip effect="dark" :content="formData[(rowIndex - 1) * 2].value+''" :disabled="formData[(rowIndex - 1) * 2].value == null || formData[(rowIndex - 1) * 2].value == ''" placement="top-start">
                  <td>
                    <span style="color: var(--basic-font-color)">{{ formData[(rowIndex - 1) * 2].value }}</span>
                  </td>
                </hite-tooltip>
                <template v-if="(rowIndex - 1) * 2 + 1 < formData.length">
                  <hite-tooltip effect="dark" :content="formData[(rowIndex - 1) * 2 + 1].label" :disabled="formData[(rowIndex - 1) * 2 + 1].label == null || formData[(rowIndex - 1) * 2 + 1].label == ''" placement="top-start">
                    <th>{{ formData[(rowIndex - 1) * 2 + 1].label }}</th>
                  </hite-tooltip>
                  <hite-tooltip effect="dark" :content="formData[(rowIndex - 1) * 2 + 1].value+''" :disabled="formData[(rowIndex - 1) * 2 + 1].value == null || formData[(rowIndex - 1) * 2 + 1].value == ''" placement="top-start">
                    <td>
                      <span style="color: var(--basic-font-color)">{{ formData[(rowIndex - 1) * 2 + 1].value }}</span>
                    </td>
                  </hite-tooltip>
                </template>
              </template>
            </tr>
          </template>
        </tbody>
      </table>
    </main>
    <no-data v-if="showLoading" text="加载中..." class="concerned_indicators_no_data"></no-data>
    <hite-beeper v-if="isBeeper && settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaintTable"></hite-beeper>
    <hite-beeper type="websocket" :topics="'indicator_cache_compensate_'+ settingData.uuid" @beep="updateTable"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
    <div v-if="popTriggerIndicatorCollectModal" class="cover-modal">
      <div :class="['cover-modal-main', {'cover-modal-main-wrapper': coverModalMainWrapper}]" ref="coverModalMain">
        <div class="cover-modal-main-inner">
          <span class="body-wrapper">
            <i class="iconfont body-text-icon">&#xe681;</i><span class="body-text">监控规则未配置[{{this.settingData.indicatorLabel}}]采集，是否要触发一次采集?</span>
          </span>
          <span class="footer-wrapper">
            <hite-button type="default" @click="closeModal">取消</hite-button>
            <hite-button @click="confirmTrigger">确定</hite-button>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import resourcePicker from "@/app/components/resource/picker/index.vue";
   import errNotice from "@/app/home/components/err-notice/index.vue"
   import noData from "@/app/home/components/no-data"
   import { pageSizes } from '@/app/home/common/index.js'
   import factorJson from "@/app/monitor/moSetting/metrics/factor_1024.json"

   export default {
    name: 'ConcernedIndicatorsTableChart',
    components: {
      resourcePicker,
      errNotice,
      noData
    },
    props: {
      settingData: {
        type: Object
      },
      dashboardType: {
        type: String
      }
    },
    data() {
      return {
        isBeeper: false,
        pageSizes: pageSizes,
        tableConfig: {
          selectMode: false,
          columns:[],
          tableHeight: undefined,
          sort: {},
          pageNum: 1,
          pageSize: this.settingData.defaultPageSize != null && this.settingData.defaultPageSize != ''? this.settingData.defaultPageSize: 10,
        },
        page: [],
        pagableCopy: [],
        nopageCopy: [],
        orderColName: null,
        orderRank: null,
        showLoading: false,
        formData: [],
        receiveNotify: false,
        popTriggerIndicatorCollectModal: false,
        showTable: false,
        coverModalMainWrapper: false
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
              this.tableConfig.tableHeight = tableHeight
            }
          })
        })
      },
      repaintTable(flag = true) {
        this.showLoading = true
        this.showTable = false
        return widgetService.queryWidgetByName.call(this, 'concerned_indicators', {
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          config: this.settingData,
          indicator: this.settingData.indicator,
          indicatorItem: this.settingData.indicatorItem.join(','),
          orderItem: this.settingData.orderItem? this.settingData.orderItem: this.settingData.indicatorItem[0],
          orderType: this.settingData.orderType,
        }).then(res => {
          if(res.status == 200) {
            this.handleResData(res.data[0], flag)
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      refreshSize() {
        this.$nextTick(() => {
          if(this.$refs['wd-table-content']) {
            const tableHeight = this.$refs['wd-table-content'].clientHeight
            this.tableConfig.tableHeight = tableHeight
          }
          if(this.$refs['coverModalMain']) {
            const clientWidth = this.$refs['wd-table-content'].clientWidth
            if(clientWidth < 548) {
              this.coverModalMainWrapper = true
            } else {
              this.coverModalMainWrapper = false
            }
          }
        })
      },
      updateTable() {
        this.receiveNotify = true
        this.repaintTable(false)
      },
      handleResData(data, ifEmptyConfirm, ifFromTrigger) {
        const columnInfos = data.propertyObject
        if((data.objectList == null || data.objectList.length === 0) && ifEmptyConfirm && !data.indicatorMonitorTemplate) {
          this.popTriggerIndicatorCollectModal = true
          this.$nextTick(() => {
            if(this.$refs['coverModalMain']) {
              const clientWidth = this.$refs['wd-table-content'].clientWidth
              if(clientWidth < 548) {
                this.coverModalMainWrapper = true
              } else {
                this.coverModalMainWrapper = false
              }
            }
          })
        } else if(!ifFromTrigger) { // 不需要触发采集的且不是调用触发采集接口回调进来的，直接关闭loading
          this.showLoading = false
        }
        if (this.settingData.indicatorType == 'collection') {
          this.tableConfig.columns = this.settingData.metricsItemsPage.filter(m => this.settingData.indicatorItem.includes(m.name)).map(metricsItem => {
            let colInfo = columnInfos.find(ci => ci.name == metricsItem.name)
            if(colInfo == null) {
              colInfo = metricsItem
            }
            let label = ''
            if(metricsItem.alias != null && metricsItem.alias != '') { // 起了别名，就不带单位
              label = metricsItem.alias
            } else {
              label = metricsItem.label
              if(metricsItem && metricsItem.unit && !metricsItem.unitConverter) { // 如果要进行单位转换，则单位不加在表头，而是拼在数值后面
                label += '('+ metricsItem.unit +')'
              }
            }
            let divisor
            if(factorJson[this.settingData.indicator] && factorJson[this.settingData.indicator].includes(metricsItem.name)) {
              divisor = 1024
            }
            let filters = null
            let filterMethod = null
            let filteredValue = null
            if(metricsItem.filtrate) {
              if(data.objectList != null && data.objectList.length > 0) {
                let set = new Set()
                data.objectList.forEach(ol => {
                  set.add(ol[metricsItem.name])
                })
                filters = []
                filterMethod = this.filterMethod
                set.forEach(s => {
                  const dict = columnInfos?.find(d => d.name === metricsItem.name)
                  const options = this.$store.getters.dictionaryInfo[dict.dict]?.options;
                  let newText = s;
                  if (options != null) {
                    options.forEach(o => {
                      if (o.value == s) {
                        newText = o.label
                      }
                    })
                  }
                  filters.push({
                    text: newText,
                    value: s
                  })
                })
              }
              filteredValue = this.changefilterContentType(metricsItem)
            }
            const column = {
              name: metricsItem.name,
              // label: metricsItem && metricsItem.unit? metricsItem.label + '('+ metricsItem.unit +')': metricsItem.label,
              label: label,
              width: 100,
              sortable: metricsItem.sortable,
              unit: metricsItem.unitConverter? metricsItem.unit: null,
              type: colInfo && colInfo.dataType && colInfo.dataType.toUpperCase() === 'ENUM'? 'enum': 'String',
              enum: colInfo && colInfo.dict? colInfo.dict: '',
              divisor: divisor,
              filtrate: metricsItem.filtrate,
              filters,
              filterMethod,
              filteredValue
            }

            // 判断是否需要换行显示
            if (this.isWrapTextColumn({ column })) {
              column.type = "template";
            }

            return column;
          })
          if(data.objectList != null && data.objectList.length > 0) {
            this.page = data.objectList
            if(this.settingData.isPage) {
              this.pagableCopy = JSON.parse(JSON.stringify(this.page))
              const filteredColumns = this.tableConfig.columns.filter(c => c.filtrate && c.filteredValue.length > 0)
              if(filteredColumns && filteredColumns.length > 0) {
                let data = []
                filteredColumns.forEach(filterCol => {
                  const colData = this.page.filter(item => filterCol.filteredValue.includes(item[filterCol.name]))
                  if(colData && colData.length > 0) {
                    data.push(...colData)
                  }
                })
                this.pagableCopy = JSON.parse(JSON.stringify(data))
              }
              this.tableConfig.total = this.pagableCopy.length
            } else {
              this.nopageCopy = JSON.parse(JSON.stringify(this.page))
            }
            this.showLoading = false // 有数据，则关闭loading
          } else {
            this.page = []
            this.pagableCopy = []
            this.nopageCopy = []
            this.tableConfig.total = 0
            this.tableConfig.sort = {}
          }
          this.showTable = true
        } else {
          this.formData = this.settingData.metricsItemsPage.filter(m => this.settingData.indicatorItem.includes(m.name)).map(metricsItem => {
            let colInfo = columnInfos.find(ci => ci.name == metricsItem.name)
            if(colInfo == null) {
              colInfo = metricsItem
            }
            let val = ''
            if(data.objectList != null && data.objectList.length > 0) {
              const vs = data.objectList[0]
              for(let key in vs) {
                if(colInfo && colInfo.name == key) {
                  if(colInfo.dataType === 'enum') {
                    val = colInfo.dict && this.$store.getters.dictionaryInfo[colInfo.dict].options.find(v => v.value == vs[key])?.label || vs[key]
                  } else {
                    val = vs[key]
                    if(val != null && val !== '' && metricsItem.unitConverter && metricsItem.unit) {
                      val = this.__indicatoItemFormatUnit({indicatorName: this.settingData.indicator, itemName: key, value: val, unit: metricsItem.unit})
                    }
                  }
                }
              }
              this.showLoading = false // 有数据，则关闭loading
            } else {
              val = '--'
            }
            let label = ''
            if(metricsItem.alias != null && metricsItem.alias != '') {
              label = metricsItem.alias
              // if(metricsItem && metricsItem.unit) {
              //   label += '('+ metricsItem.unit +')'
              // }
            } else {
              label = metricsItem.label
              if(metricsItem && metricsItem.unit && !metricsItem.unitConverter) {
                label += '('+ metricsItem.unit +')'
              }
            }
            return {
              name: metricsItem.name,
              // label: metricsItem && metricsItem.unit? metricsItem.label + '('+ metricsItem.unit +')': metricsItem.label,
              label: label,
              value: val
            }

          })
        }
      },
      filterMethod(value, row, column) {
        return value == row[column.property]
      },
      filterChange(filters) {
        if(filters && Object.keys(filters).length > 0) {
          const ks = Object.keys(filters)
          let data = []
          let hasfilterContext = false
          for(let prop of ks) {
            if(filters[prop] && filters[prop].length > 0) {
              hasfilterContext = true
              data = this.page.filter(item => filters[prop].includes(item[prop]))
            }
          }
          if(hasfilterContext) {
            this.pagableCopy = JSON.parse(JSON.stringify(data))
          } else {
            this.pagableCopy = JSON.parse(JSON.stringify(this.page))
          }
        } else {
          this.pagableCopy = JSON.parse(JSON.stringify(this.page))
        }
        this.tableConfig.total = this.pagableCopy.length
      },
      waitNotify() {
        this.receiveNotify = false
        let timer = setTimeout(() => {
          timer = null
          if(!this.receiveNotify) {
            this.showLoading = false
          }
        }, 60000)
      },
      pagableSortChange(sort) {
        if(!sort) {
          return
        }
        this.orderColName = sort.column
        this.orderRank = sort.order
        this.orderPage(this.orderColName, this.orderRank, true)
      },
      nopageSortChange(sort) {
        if(!sort) {
          return
        }
        this.orderColName = sort.column
        this.orderRank = sort.order
        this.orderPage(this.orderColName, this.orderRank, false)
      },
      orderPage(orderColName, orderRank, isPage) {
        let pageData = null
        if(isPage) {
          pageData = this.pagableCopy
        } else {
          pageData = this.nopageCopy
        }
        if(pageData.length > 0) {
          pageData.sort((a, b) => {
            if(orderRank === 'desc') {
              if(Number.isNaN(Number(b[orderColName]))) {
                return (b[orderColName] + '').localeCompare(a[orderColName] + '')
              } else {
                return b[orderColName] - a[orderColName]
              }
            } else {
              if(Number.isNaN(Number(a[orderColName]))) {
                return (a[orderColName] + '').localeCompare(b[orderColName] + '')
              } else {
                return a[orderColName] - b[orderColName]
              }
            }
          })
        }
      },
      multiHandleSizeChange(val) {
        this.tableConfig.pageSize = val;
        this.tableConfig.pageNum = 1;
      },
      multiHandleCurrentChange(val) {
        this.tableConfig.pageNum = val
      },
      getEnumLabel(val, key) {
        if(key == null || key == '') {
          return val
        } else if(this.$store.getters.dictionaryInfo[key].options.find(v => v.value == val) != null) {
          return this.$store.getters.dictionaryInfo[key].options.find(v => v.value == val).label
        }
        return val
      },
      triggerIndicatorCollect() {
        this.showLoading = true
        this.showTable = false
        return widgetService.queryWidgetByName.call(this, 'concerned_indicators', {
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          config: this.settingData,
          indicator: this.settingData.indicator,
          indicatorItem: this.settingData.indicatorItem.join(','),
          orderItem: this.settingData.orderItem? this.settingData.orderItem: this.settingData.indicatorItem[0],
          orderType: this.settingData.orderType,
          triggerCollector: true
        }).then(res => {
          if(res.status == 200) {
            this.handleResData(res.data[0], false, true)
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      closeModal() {
        this.popTriggerIndicatorCollectModal = false
        this.showLoading = false
      },
      confirmTrigger() {
        this.popTriggerIndicatorCollectModal = false
        this.triggerIndicatorCollect().then(() => {
          this.waitNotify()
        })
      },
      changefilterContentType(metricsItem) {
        if(metricsItem.filterContent && metricsItem.filterContent.length > 0) {
          if(['integer', 'long', 'float', 'double', 'timetick'].includes(metricsItem.dataType) ) {
            return metricsItem.filterContent.map(c => +c)
          } else if(metricsItem.dataType === 'boolean') {
            return metricsItem.filterContent.map(c => {
              if(c === true || c === 'true') {
                return true
              } else if(c === false || c === 'false') {
                return false
              }
              return c
            })
          } else {
            return metricsItem.filterContent
          }
        } else {
          return null
        }
      },
      isWrapTextColumn(args = {}) {
        const { column } = args;
        const { indicator } = this.settingData;
        // mysql会话的执行SQL列需要换行显示
        const wrapTextIndicators = ["mysql_process.info"];
        const isWrapTextIndicator = wrapTextIndicators.includes(
          `${indicator}.${column.name}`
        );

        return isWrapTextIndicator;
      },
    },
  }
</script>
<style lang="scss" scoped>
  .table-container {
    width: 100%;
    // min-width: 480px;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    display: flex;
    flex-direction: column;
    position: relative;
    .resouce-name {
      display: flex;
      align-items: center;
      margin-bottom: 8px;
      .resouce-name-label {
        height: 32px;
        margin-right: 8px;
        margin-left: 1px;
        font-size: 14px;
        // font-weight: 600;
        color: var(--basic-font-color);
        line-height: 32px;
      }
      .resouce-name-content {
        flex: 1;
      }
    }
    .wd-table-wrapper {
      height: 100%;
      padding-left: 8px;
      padding-right: 8px;
      padding-top: 8px;
      border: 1px solid transparent;
      display: flex;
      flex-direction: column;
      position: relative;
      .wd-table-content {
        flex: 1;
        overflow: hidden;
        border: 1px solid var(--static-table-wrapper-border-color);
        ::v-deep .static-table-container {
          margin-right: -1px;
          .static-table-wrapper{
            border: 0 none;
            &::before, &::after {
              height: 0;
            }
          }
        }
      }
    }
    .content {
      height: 100%;
      overflow-y: auto;
      .table {
        width: 100%;
        border-bottom: solid 1px var(--el-collapse-item-border-color);
        border-collapse:collapse;
        table-layout: fixed;
        .table-body {
          width: 100%;
          .tr {
            >th, >td {
              padding-top: 0;
              padding-bottom: 0;
              padding-left: 12px;
              padding-right: 12px;
              font-size: 14px;
              font-weight: 400;
              height: 36px;
              line-height: 36px;
              color: var(--basic-font-color);
              vertical-align: middle;
              border: solid 1px var(--el-collapse-item-border-color);
            }
            th {
              width: 130px;
              font-weight: 600;
              text-align: left;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              background: var(--el-collapse-item__header-bg);
              &:first-of-type {
                border-left: 0 none;
              }
            }
            td {
              text-align: left;
              overflow: hidden;
              white-space: nowrap;
              text-overflow: ellipsis;
              background: var(--basic-bg-color);
              &:last-of-type {
                border-right: 0 none;
              }
            }
            &:first-of-type {
              >th, >td {
                border-top: 0 none;
              }
            }
            .mul-line-textarea {
              display: block;
              margin: 0;
              width: 100%;
              height: 70px;
              line-height: 26px;
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              background: var(--basic-bg-color);
              border: 0 none;
              resize: none;
              overflow-x: hidden;
              overflow-y: auto;
              &:focus-visible {
                outline: none;
              }
            }
          }
        }
      }
    }
    .concerned_indicators_no_data {
      position: absolute;
      background: var(--dashboard-chart-bg);
    }
    .cover-modal {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      z-index: 999;
      display: flex;
      justify-content: center;
      align-items: center;
      user-select: none;
      .cover-modal-main {
        background: var(--el-dialog__body-bg);
        border-radius: 8px;
        color: var(--basic-font-color);
        padding: 2px 16px;
        font-size: 14px;
        text-align: center;
        white-space: normal;
        &.cover-modal-main-wrapper {
          .cover-modal-main-inner {
            max-width: 342px;
          }
        }
        .cover-modal-main-inner {
          font-size: 0;
          text-align: center;
          white-space: normal;
        }
        .body-wrapper {
          text-align: left;
          font-size: 14px;
          white-space: nowrap;
          display: inline-block;
        }
        .body-text {
          display: inline-block;
          line-height: 30px;
          margin: 0;
          white-space: pre-wrap;
          padding-left: 8px;
          padding-right: 8px;
          text-align: left;
        }
        .body-text-icon {
          color: #39ADFF;
          font-size: 14px;
          display: inline-block;
          width: 14px;
          height: 14px;
          line-height: 30px;
          vertical-align: top;
        }
      }
      .footer-wrapper {
        font-size: 14px;
        white-space: nowrap;
        height: 36px;
        line-height: 36px;
      }
    }
    .wrap-cell-tooltip {
      ::v-deep {
        .link-tooltip-text {
          white-space: initial !important;
        }
      }
    }
  }
</style>
