<template>
  <div class="table-container">
    <div class="resouce-name" v-if="dashboardType == 'dashboard'">
      <label class="resouce-name-label">资源名称</label>
      <resource-picker v-model="settingData.resourceId" :meta="'Resource'" :readonly="true" class="resouce-name-content"></resource-picker>
    </div>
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
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaitTable"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import resourcePicker from "@/app/components/resource/picker/index.vue";
   import errNotice from "@/app/home/components/err-notice/index.vue"
   import { pageSizes } from '@/app/home/common/index.js'

   export default {
    name: 'tableChart',
    components: {
      resourcePicker,
      errNotice,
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
        orderRank: null
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        this.repaitTable().then(() => {
          this.isBeeper = true
          this.$nextTick(() => {
            const tableHeight = this.$refs['wd-table-content'].clientHeight
            this.tableConfig.tableHeight = tableHeight
          })
        })
      },
      repaitTable() {
        return widgetService.queryWidgetByName.call(this, 'concerned_indicators', {
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          config: this.settingData,
          indicator: this.settingData.indicator,
          indicatorItem: this.settingData.indicatorItem.join(','),
          orderItem: this.settingData.orderItem,
          orderType: this.settingData.orderType,
        }).then(res => {
          if(res.status == 200) {
            const columnInfos = res.data[0].propertyObject
            this.tableConfig.columns = this.settingData.metricsItemsPage.filter(m => this.settingData.indicatorItem.includes(m.name)).map(metricsItem => {
              const colInfo = columnInfos.find(ci => ci.name == metricsItem.name)
              if(colInfo == null) {
                colInfo = metricsItem
              }
              return {
                name: metricsItem.name, 
                // label: metricsItem && metricsItem.unit? metricsItem.label + '('+ metricsItem.unit +')': metricsItem.label, 
                label: metricsItem.alias != null && metricsItem.alias != ''? metricsItem.alias: metricsItem && metricsItem.unit? metricsItem.label + '('+ metricsItem.unit +')': metricsItem.label, 
                width: 100,
                type: colInfo && colInfo.dataType === 'enum'? 'enum': 'String',
                enum: colInfo && colInfo.dict? colInfo.dict: '',
                sortable:"auto"
              }

            })
            if(res.data[0].objectList != null) {
              this.page = res.data[0].objectList
              this.pageCopy = JSON.parse(JSON.stringify(this.page))
              this.tableConfig.total = this.page.length
            } else {
              this.page = []
              this.pageCopy = []
              this.tableConfig.total = 0
              this.tableConfig.sort = {}
            }
          } else {
            this.$refs.errNotice.open(res.message)
          }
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
      }
    },
  }
</script>
<style lang="scss" scoped>
  .table-container {
    width: 100%;
    min-width: 480px;
    height: 100%;
    padding-left: 8px;
    padding-right: 8px;
    padding-top: 8px;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    display: flex;
    flex-direction: column;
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
      height: calc(100% - 32px);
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
  }
</style>