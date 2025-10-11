<template>
  <div class="table-container">
    <div class="wd-table-wrapper">
      <div class="wd-table-content" ref="wd-table-content">
        <hite-static-table
          ref="multiTable"
          :value="settingData.isPage? pageCopy.slice((tableConfig.pageNum - 1) * tableConfig.pageSize, tableConfig.pageNum * tableConfig.pageSize): pageCopy"
          :config="tableConfig"
          @sortChange="sortChange"
        >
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
    name: 'tableChart',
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
        pageCopy: [],
        orderColName: null,
        orderRank: null,
        showLoading: false,
        receiveNotify: false,
        popTriggerIndicatorCollectModal: false,
        coverModalMainWrapper: false,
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
        return widgetService.queryWidgetByName.call(this, 'sfp_power', {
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
        this.repaintTable()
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
        this.tableConfig.columns = this.settingData.metricsItemsPage.filter(m => this.settingData.indicatorItem.includes(m.name)).map(metricsItem => {
          let colInfo = columnInfos.find(ci => ci.name == metricsItem.name)
          if(colInfo == null) {
            colInfo = metricsItem
          }
          let label = ''
          if(metricsItem.alias != null && metricsItem.alias != '') { // 起了别名，就不带单位
            label = metricsItem.alias
            // if(metricsItem && metricsItem.unit) {
            //   label += '('+ metricsItem.unit +')'
            // }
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
          return {
            name: metricsItem.name,
            // label: metricsItem && metricsItem.unit? metricsItem.label + '('+ metricsItem.unit +')': metricsItem.label,
            label: label,
            width: 100,
            sortable: metricsItem.sortable,
            unit: metricsItem.unitConverter? metricsItem.unit: null,
            type: colInfo && colInfo.dataType === 'enum'? 'enum': 'String',
            enum: colInfo && colInfo.dict? colInfo.dict: '',
            divisor: divisor
          }

        })
        if(data.objectList != null && data.objectList.length > 0) {
          this.showLoading = false
          this.page = data.objectList
          this.pageCopy = JSON.parse(JSON.stringify(this.page))
          this.tableConfig.total = this.page.length
        } else {
          if(data.needPrompt) {
            this.showLoading = true
            this.waitNotify()
          }
          this.page = []
          this.pageCopy = []
          this.tableConfig.total = 0
          this.tableConfig.sort = {}
        }

        this.showTable = true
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
      sortChange(sort) {
        if(!sort) {
          return
        }
        this.orderColName = sort.column
        this.orderRank = sort.order
        this.orderPage(this.orderColName, this.orderRank)
      },
      orderPage(orderColName, orderRank) {
        if(this.pageCopy.length > 0) {
          this.pageCopy.sort((a, b) => {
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
      triggerIndicatorCollect() {
        return widgetService.queryWidgetByName.call(this, 'sfp_power', {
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
    },
  }
</script>
<style lang="scss" scoped>
  .table-container {
    width: 100%;
    min-width: 480px;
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
  }
</style>
