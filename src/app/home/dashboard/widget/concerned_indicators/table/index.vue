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
          :page-sizes="[15, 30, 50, 100]"
          :page-size="tableConfig.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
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
   import metricsService from '@/api/monitor/metricsService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"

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
        form: null,
        isBeeper: false,
        tableConfig: {
          selectMode: false,
          columns:[],
          tableHeight: undefined,
          sort: {},
          showIndex: true,
          pageNum: 1,
          pageSize: this.settingData.defaultPageSize != null && this.settingData.defaultPageSize != ''? this.settingData.defaultPageSize: 10,
        },
        page: [],
        pageCopy: [],
        metricsItems: [],
        orderColName: null,
        orderRank: null
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        this.getMetricsItems(this.settingData.indicator.id).then(() => {
          this.repaitTable().then(() => {
            this.isBeeper = true
            this.$nextTick(() => {
              const tableHeight = this.$refs['wd-table-content'].clientHeight
              this.tableConfig.tableHeight = tableHeight
            })
          })
        }).catch(err => {
          this.repaitTable().then(() => {
            this.isBeeper = true
            this.$nextTick(() => {
              const tableHeight = this.$refs['wd-table-content'].clientHeight
              this.tableConfig.tableHeight = tableHeight
            })
          })
        });
      },
      repaitTable() {
        return widgetService.queryWidgetByName('concerned_indicators', {
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          config: this.settingData,
          indicator: this.settingData.indicator.name,
          indicatorItem: this.settingData.indicatorItem.join(','),
          orderItem: this.settingData.orderItem,
          orderType: this.settingData.orderType,
        }).then(res => {
          if(res.status == 200) {
            if(res.data[0].propertyObject != null) { 
              this.tableConfig.columns = Object.entries(res.data[0].propertyObject).map(item => {
                const metricsItem = this.metricsItems.find(mi => mi.name === item[0])
                return {
                  name: item[0], 
                  label: metricsItem && metricsItem.unit? item[1] + '('+ metricsItem.unit +')': item[1], 
                  width: 100,
                  type: metricsItem && metricsItem.dataType === 'enum'? 'enum': 'String',
                  enum: metricsItem && metricsItem.dict? metricsItem.dict: '',
                  sortable:"auto"
                }
              })
              this.page = res.data[0].objectList
              this.pageCopy = JSON.parse(JSON.stringify(this.page))
              this.tableConfig.total = this.page.length
              // this.tableConfig.sort = { column: this.settingData.orderItem? this.settingData.orderItem: this.tableConfig.columns[0].name, order: this.settingData.orderType? this.settingData.orderType: 'asc'}
              // this.orderColName = this.settingData.orderItem? this.settingData.orderItem: this.tableConfig.columns[0].name
              // this.orderRank = this.settingData.orderType? this.settingData.orderType: 'asc'
              // this.orderPage(this.orderColName, this.orderRank)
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
      getMetricsItems(indicatorId) {
        return metricsService.getMetrics(indicatorId).then(res => {
          if(res.status == 200) {
            this.metricsItems = res.data.items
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
      .resouce-name-label {
        height: 32px;
        margin-right: 8px;
        margin-left: 1px;
        font-size: 14px;
        font-weight: 600;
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
        overflow: auto;
        border: 1px solid var(--static-table-wrapper-border-color);
        ::v-deep .static-table-container .static-table-wrapper{
          border: 0 none;
          &::before, &::after {
            height: 0;
          }
        }
      }
    }
  }
</style>