<template>
  <div class="scatterChart-container">
    <div class="chart-wrapper">
      <div class="chart-title">
        <div class="icon-item">
          <div class="icon-item-icon">
            <div class="status-square online"></div>
          </div>
          <span class="icon-item-text">在线 <i>{{ onlineCount }}</i></span>
        </div>
        <div class="icon-item">
          <div class="icon-item-icon">
            <div class="status-square offline"></div>
          </div>
          <span class="icon-item-text">离线 <i>{{ offlineCount }}</i></span>
        </div>
        <div class="icon-item">
          <div class="icon-item-icon">
            <div class="status-square unknown"></div>
          </div>
          <span class="icon-item-text">未知 <i>{{ unknownCount }}</i></span>
        </div>
      </div>
      <div class="chart-body" v-if="settingData.showByType == 0">
        <div class="chart-body-inner">
          <div class="chart-item-wrapper">
            <div class="chart-item" v-for="item in form" :key="item.id" :title="'IP：' + item.ip" @click="goPerformanceDetail(item)">
              <div v-if="item.workingState == 'online'" class="status-square online"></div>
              <div v-else-if="item.workingState == 'offline'" class="status-square offline"></div>
              <div v-else class="status-square unknown"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="table-body" ref="table-body" v-else>
        <hite-static-table
          ref="table"
          :value="tableData"
          :config="tableConfig"
        >
          <template v-slot:row="scope">
            <div class="chart-item-wrapper" v-if="scope.column.name === 'content'">
              <div class="chart-item" v-for="item in scope.row.data.data" :key="item.id" :title="'IP：' + item.ip" @click="goPerformanceDetail(item)">
                <div v-if="item.workingState == 'online'" class="status-square online"></div>
                <div v-else-if="item.workingState == 'offline'" class="status-square offline"></div>
                <div v-else class="status-square unknown"></div>
              </div>
            </div>
            <div class="status-sum" v-if="scope.column.name === 'status'">
              <div class="icon-item">
                <div class="icon-item-icon">
                  <div class="status-square online"></div>
                </div>
                <span class="icon-item-text">在线 <i>{{ scope.row.data.onlineCount }}</i></span>
              </div>
              <div class="icon-item">
                <div class="icon-item-icon">
                  <div class="status-square offline"></div>
                </div>
                <span class="icon-item-text">离线 <i>{{ scope.row.data.offlineCount }}</i></span>
              </div>
              <div class="icon-item">
                <div class="icon-item-icon">
                  <div class="status-square unknown"></div>
                </div>
                <span class="icon-item-text">未知 <i>{{ scope.row.data.unknownCount }}</i></span>
              </div>
            </div>
          </template>
        </hite-static-table>
      </div>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaintChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"

   export default {
    name: 'scatterChart',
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
        form: null,
        tableData: [],
        isBeeper: false,
        onlineCount: 0,
        offlineCount: 0,
        unknownCount: 0,
        tableConfig: {
          selectMode: false,
          tableHeight: null,
          columns: [
            { name: "type", label: "设备类型", width: 100, widthFixed: true, sortable: false },
            { name: "content", label: "设备", width: 100, type: 'template', sortable: false },
            { name: "status", label: "在线状态", width: 130, widthFixed: true, type: 'template', sortable: false },
          ],
        }
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        this.repaintChart().then(res => {
          this.isBeeper = true
          this.$nextTick(() => {
            if(this.settingData.showByType == 1) {
              if(this.$refs['table-body']) {
                const tableHeight = this.$refs['table-body'].clientHeight
                this.tableConfig.tableHeight = tableHeight - 12
              }
            }
          })
        })
      },
      repaintChart() {
        return widgetService.queryWidgetByName.call(this, 'device_status', {includeList: this.settingData.includeList, excludeList: this.settingData.excludeList, config: this.settingData}).then(res => {
          if(res.status == 200) {
            this.form = res.data
            let list = {}
            this.tableData = []
            this.onlineCount = 0
            this.offlineCount = 0
            this.unknownCount = 0
            this.form.forEach(item => {
              if(!list[item.metaClass]) {
                list[item.metaClass] = {data: [item], onlineCount: 0, offlineCount: 0, unknownCount: 0}
              } else {
                list[item.metaClass].data.push(item)
              }
              if(item.workingState == 'online') {
                this.onlineCount++
                list[item.metaClass].onlineCount++
              } else if(item.workingState == 'offline') {
                this.offlineCount++
                list[item.metaClass].offlineCount++
              } else {
                this.unknownCount++
                list[item.metaClass].unknownCount++
              }
            })
            for(const [metaClass, metaClassData] of Object.entries(list)) {
              this.tableData.push({
                type: this.__getMetaLabel(metaClass),
                data: metaClassData,
                content: '',
                status: ''
              })
            }
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      goPerformanceDetail(item) {
        this.$toPage({name: 'performanceDetail', params:{meta: item.metaClass, id: item.id}})
      },
      refreshSize() {
        this.$nextTick(() => {
          if(this.settingData.showByType == 1) {
            if(this.$refs['table-body']) {
              const tableHeight = this.$refs['table-body'].clientHeight
              this.tableConfig.tableHeight = tableHeight - 12
            }
          }
        })
      },
    },
  }
</script>

<style lang="scss" scoped>
  .scatterChart-container {
    width: 100%;
    min-width: 400px;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    position: relative;
    .chart-wrapper {
      display: flex;
      flex-direction: column;
      height: 100%;
      .chart-title {
        display: flex;
        justify-content: flex-end;
        padding-right: 20px;
        margin-top: 11px;
        margin-bottom: 4px;
        .icon-item {
          height: 22px;
          margin-left: 16px;
          .icon-item-icon {
            display: inline-block;
            width: 12px;
            height: 12px;
            line-height: 22px;
          }
          .icon-item-text {
            display: inline-block;
            font-size: 14px;
            height: 22px;
            line-height: 22px;
            color: var(--basic-font-color);
            > i {
              font-style: normal;
              margin-left: 4px;
            }
          }
        }
      }
      .chart-body {
        width: 100%;
        flex: 1;
        padding: 0px 11px 12px 11px;
        overflow: hidden;
        .chart-body-inner {
          width: 100%;
          height: 100%;
          padding: 6px 6px 6px 6px;
          background: var(--el-collapse-item__header-bg);
          overflow: auto;
        }
        .chart-item-wrapper {
          width: 100%;
          height: 100%;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          align-content: flex-start;
          .chart-item {
            width: 16px;
            height: 16px;
            line-height: 16px;
            margin: 2px;
            cursor: pointer;
          }
        }
      }
      .table-body {
        width: 100%;
        flex: 1;
        overflow: hidden;
        padding: 4px 8px 8px 8px;
        .table-body-wrapper {
          height: 100%;
          overflow: hidden;
        }
        .static-table-container {
          .chart-item-wrapper {
            width: 100%;
            height: 100%;
            padding-top: 13px;
            padding-bottom: 13px;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            align-content: flex-start;
            .chart-item {
              width: 16px;
              height: 16px;
              line-height: 16px;
              margin: 2px;
              cursor: pointer;
            }
          }
          .status-sum {
            padding-top: 10px;
            padding-bottom: 10px;
            .icon-item {
              height: 22px;
              white-space: nowrap;
              .icon-item-icon {
                display: inline-block;
                width: 12px;
                height: 12px;
                line-height: 22px;
              }
              .icon-item-text {
                display: inline-block;
                font-size: 14px;
                height: 22px;
                line-height: 22px;
                color: var(--basic-font-color);
                > i {
                  font-style: normal;
                  margin-left: 4px;
                }
              }
            }
          }
        }
      }
      .status-square {
        display: inline-block;
        width: 100%;
        height: 100%;
        border-radius: 2px 2px 2px 2px;
        &.online {
          background: #52BC47;
        }
        &.offline {
          background: #F84040;
        }
        &.unknown {
          background: #D9D9D9;
        }
      }
    }
  }
</style>
