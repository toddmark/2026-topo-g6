<template>
  <div class="table-container">
    <resource-select v-model="settingData.resourceId" :meta="'Resource'" :readonly="true"></resource-select>
    <div class="wd-table-wrapper">
      <div class="wd-table-content">
        <hite-static-table
          ref="multiTable"
          :value="settingData.isPage? multiPage.slice((multiTableConfig.pageNum - 1) * multiTableConfig.pageSize, multiTableConfig.pageNum * multiTableConfig.pageSize): multiPage"
          :config="multiTableConfig"
        >
        </hite-static-table>
      </div>
      <div class="pagination" v-if="settingData.isPage">
        <el-pagination
          @size-change="multiHandleSizeChange"
          @current-change="multiHandleCurrentChange"
          :current-page.sync="multiTableConfig.pageNum"
          :page-sizes="[15, 30, 50, 100]"
          :page-size="multiTableConfig.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="multiTableConfig.total"
          popper-class="select_bottom"
        >
        </el-pagination>
      </div>
    </div>
    <hite-beeper v-if="isBeeper" v-show="false" type="timer" :timeout="settingData.frequency"
      @beep="repaitTable"></hite-beeper>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import ResourceSelect from "@/app/components/resource/select/index.vue";
   import metricsService from '@/api/monitor/metricsService.js';

   export default {
    name: 'tableChart',
    components: {
      ResourceSelect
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
        multiTableConfig: {
          selectMode: false,
          columns:[],
          tableHeight: undefined,
          sort: {},
          stripe: false,
          showIndex: true,
          pageNum: 1,
          pageSize: this.settingData.defaultPageSize != null && this.settingData.defaultPageSize != ''? this.settingData.defaultPageSize: 10,
        },
        multiPage: [],
        metricsItems: [],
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
              const tableHeight = document.querySelector('.wd-table-content').clientHeight
              this.multiTableConfig.tableHeight = tableHeight
            })
          })
        }).catch(err => {
          this.repaitTable().then(() => {
            this.isBeeper = true
            this.$nextTick(() => {
              const tableHeight = document.querySelector('.wd-table-content').clientHeight
              this.multiTableConfig.tableHeight = tableHeight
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
              this.multiTableConfig.columns = Object.entries(res.data[0].propertyObject).map(item => {
                const metricsItem = this.metricsItems.find(mi => mi.name === item[0])
                return {
                  name: item[0], 
                  label: item[1], 
                  width: 100,
                  type: metricsItem && metricsItem.dataType === 'enum'? 'enum': 'String',
                  enum: metricsItem && metricsItem.dict? metricsItem.dict: ''
                }
              })
              this.multiPage = res.data[0].objectList
              this.multiTableConfig.total = this.multiPage.length
              this.multiTableConfig.sort = { column: this.settingData.orderItem? this.settingData.orderItem: this.multiTableConfig.columns[0].name, order: this.settingData.orderType? this.settingData.orderType: 'asc'}
            } else {
              this.multiPage = []
              this.multiTableConfig.total = 0
              this.multiTableConfig.sort = {}
            }
          } else {
            this.$message.error(res.message);
          }
        })
      },
      getMetricsItems(indicatorId) {
        return metricsService.getMetrics(indicatorId).then(res => {
          if(res.status == 200) {
            this.metricsItems = res.data.items
          } else {
            this.$message.error(res.message);
          }
        })
      },
      multiHandleSizeChange(val) {
        this.multiTableConfig.pageSize = val;
        this.multiTableConfig.pageNum = 1;
      },
      multiHandleCurrentChange(val) {
        this.multiTableConfig.pageNum = val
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
    background: var(--dashboard-chart-bg);
    display: flex;
    flex-direction: column;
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
      .pagination {
        height: 41px;
        padding-top: 1px;
        padding: 0px 24px;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        &::before {
          content: '';
          height: 1px;
          position: absolute;
          bottom: 41px;
          left: 0px;
          right: 0px;
          background: var(--static-table-wrapper-border-color);
        }
      }
    }
  }
</style>