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
      <div class="table-body" v-else>
        <div class="table-body-wrapper">
          <div class="table">
            <div class="tbody">
              <div class="tr" v-for="[metaClass, metaClassData] in Object.entries(tableData)" :key="metaClass">
                <div class="cell meta-class"><span>{{ __getMetaLabel(metaClass) }}</span></div>
                <div class="cell status-chart">
                  <div class="chart-item-wrapper">
                    <div class="chart-item" v-for="item in metaClassData.data" :key="item.id" :title="'IP：' + item.ip" @click="goPerformanceDetail(item)">
                      <div v-if="item.workingState == 'online'" class="status-square online"></div>
                      <div v-else-if="item.workingState == 'offline'" class="status-square offline"></div>
                      <div v-else class="status-square unknown"></div>
                    </div>
                  </div>
                </div>
                <div class="cell status-sum">
                  <div class="table-title">
                    <div class="icon-item">
                      <div class="icon-item-icon">
                        <div class="status-square online"></div>
                      </div>
                      <span class="icon-item-text">在线 <i>{{ metaClassData.onlineCount }}</i></span>
                    </div>
                    <div class="icon-item">
                      <div class="icon-item-icon">
                        <div class="status-square offline"></div>
                      </div>
                      <span class="icon-item-text">离线 <i>{{ metaClassData.offlineCount }}</i></span>
                    </div>
                    <div class="icon-item">
                      <div class="icon-item-icon">
                        <div class="status-square unknown"></div>
                      </div>
                      <span class="icon-item-text">未知 <i>{{ metaClassData.unknownCount }}</i></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaitChart"></hite-beeper>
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
        tableData: {},
        isBeeper: false,
        onlineCount: 0,
        offlineCount: 0,
        unknownCount: 0
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        this.repaitChart().then(res => {
          this.isBeeper = true
        })
      },
      repaitChart() {
        return widgetService.queryWidgetByName('device_status', {includeList: this.settingData.includeList, excludeList: this.settingData.excludeList, config: this.settingData}).then(res => {
            if(res.status == 200) {
              this.form = res.data
              this.tableData = {}

              this.onlineCount = 0
              this.offlineCount = 0
              this.unknownCount = 0
              this.form.forEach(item => {
                if(!this.tableData[item.metaClass]) {
                  this.tableData[item.metaClass] = {data: [item], onlineCount: 0, offlineCount: 0, unknownCount: 0}
                } else {
                  this.tableData[item.metaClass].data.push(item)
                }
                if(item.workingState == 'online') {
                  this.onlineCount++
                  this.tableData[item.metaClass].onlineCount++
                } else if(item.workingState == 'offline') {
                  this.offlineCount++
                  this.tableData[item.metaClass].offlineCount++
                } else {
                  this.unknownCount++
                  this.tableData[item.metaClass].unknownCount++
                }
              })
            } else {
              this.$refs.errNotice.open(res.message)
            }
          })
      },
      goPerformanceDetail(item) {
        this.$router.push({name: 'performanceDetail', params:{meta: item.metaClass, id: item.id}})
      }
    },
  }
</script>

<style lang="scss" scoped>
  .scatterChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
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
        padding: 4px 8px 8px 8px;
        overflow: hidden;
        .table-body-wrapper {
          height: 100%;
          overflow: auto;
        }
        .table {
          display: table;
          width: 100%;
          border: 1px solid var(--basic-border-color);
          border-collapse:collapse;
          .tbody {
            display: table-row-group;
            .tr {
              display: table-row;
              border: 1px solid var(--basic-border-color);
              .cell {
                display: table-cell;
                border: 1px solid var(--basic-border-color);
                vertical-align: middle;
                text-align: left;
                &.meta-class {
                  padding-left: 12px;
                  padding-right: 12px;
                  font-size: 14px;
                  font-weight: 400;
                  color: var(--basic-font-color);
                }
                &.status-chart {
                  padding-left: 10px;
                  padding-right: 13px;
                  padding-top: 13px;
                  padding-bottom: 13px;
                }
                &.status-sum {
                  padding-left: 25px;
                  padding-right: 25px;
                  padding-top: 10px;
                  padding-bottom: 10px;
                }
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
              .table-title {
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