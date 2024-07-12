<template>
  <div class="table-container">
    <div class="wd-table-wrapper">
      <div class="wd-table-content" ref="wd-table-content">
        <hite-static-table
          ref="multiTable"
          :value="page"
          :config="tableConfig"
        >
          <template v-slot:row="data">
            <template v-if="data.column.type == 'template'">
              <span v-if="settingData.indicator == 'system' && data.column.name == 'upTime' || settingData.indicator == 'host_info' && data.column.name == 'uptime'">
                {{ __formatDiff(data.row[data.column.name] * 10) }}
              </span>
              <hite-progress v-else-if="showTableType == 'progress'" :stroke-width="14" :percentage="data.row[data.column.name]"></hite-progress>
              <span v-else>{{ data.row[data.column.name] }}</span>
            </template>
          </template>
        </hite-static-table>
      </div>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaintTable"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"

   export default {
    name: 'tableChart',
    components: {
      errNotice
    },
    props: {
      settingData: {
        type: Object
      }
    },
    data() {
      return {
        isBeeper: false,
        tableConfig: {
          selectMode: false,
          columns:[
            // { name: "label", label: "名称", width:120 },
            // { name: "value", label: "值", type:"template", width:120 }
          ],
          tableHeight: undefined,
          showIndex: true,
        },
        page: [],
        showTable: true,
        showTableType: 'progress'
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
      repaintTable() {
        return widgetService.queryWidgetByName.call(this, 'topN', {
          resourceClass: this.settingData.resourceClass,
          resourceIds: this.settingData.resourceIds,
          config: this.settingData,
          indicator: this.settingData.indicator,
          indicatorItem: this.settingData.indicatorItemArr.join(','),
          topN: this.settingData.topN,
          orderItem: this.settingData.orderItem,
          orderType: this.settingData.orderType,
        }).then(res => {
          if(res.status == 200) {
            const orderItem = this.settingData.metricsItemsPage.find(mi => mi.name === this.settingData.orderItem)
            if(orderItem && orderItem.unit =='%' && this.settingData.showTableType == 'progress') {
              this.showTableType = 'progress'
            } else {
              this.showTableType = 'number'
            }

            const columnsData = res.data[0].columns
            this.tableConfig.columns = this.settingData.metricsItemsPage.filter(m => this.settingData.indicatorItemArr.includes(m.name)).map(metricsItem => {
              let colInfo = columnsData.find(cd => cd.name == metricsItem.name)
              if(colInfo == null) {
                colInfo = metricsItem
              }
              // 运行时长单独处理
              if((this.settingData.indicator == "system" && colInfo.name == 'upTime' || this.settingData.indicator == 'host_info' && colInfo.name == 'uptime' )) {
                return {
                  name: metricsItem.name,
                  label: metricsItem.alias || metricsItem.label,
                  width: 100,
                  type: 'template'
                }
              } else {
                return {
                  name: metricsItem.name,
                  label: (metricsItem.alias || metricsItem.label) + (colInfo && colInfo.unit != null && colInfo.unit != ''? '('+ colInfo.unit +')': ''),
                  width: 100,
                  type: colInfo && colInfo.dataType === 'enum'? 'enum': colInfo && colInfo.unit && colInfo.unit == '%'? 'template': 'String',
                  enum: colInfo && colInfo.dict? colInfo.dict: '',
                }
              }
            })
            this.tableConfig.columns.unshift({
              name: 'resourceLabel',
              label: '资源名称',
              width: 120,
              type:"router",
              router: {name: "resourceView", params: [{ paramKey: 'meta',  key: "resourceClass"} , {template: "resource"}, { paramKey: 'id', key: "resourceId"}]},
            })
            if(res.data[0].list != null) {
              this.page = res.data[0].list
            } else {
              this.page = []
            }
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
