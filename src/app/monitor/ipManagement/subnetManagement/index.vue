<template>
  <div class="container ipManagement-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键词搜索" v-model="filterText" class="search-input">
            <div class="search-suffix" slot="suffix">
              <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);"
                :style="$$theme == 'dark' ? 'color: #FFFFFF' : 'color: #8C8C8C'">&#xe683;</i>
            </div>
          </hite-input>
        </div>
        <div class="tree-wrapper">
          <hite-tree class="filter-tree" :data="treeData" :props="defaultProps" :highlight-current="true"
            :expand-on-click-node="false" node-key="subnet" default-expand-all
            :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, defaultProps.label)"
            :render-content="renderContent" @current-change="nodeClick" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper" v-show="selectedData">
          <el-tabs v-model="selectedSubNetName" @tab-click="subnetTabClick">
            <el-tab-pane v-for="tabName in subNetsTab" :label="tabName" :name="tabName" :key="tabName">
              <span class="label__customize" slot="label">{{ tabName }}</span>
            </el-tab-pane>
          </el-tabs>
          <div class="ip-address-container">
            <div class="ip-address-statistics">
              <div class="ip-address-count">
                <div class="ip-address-count-item ip-address-count-item-online">
                  <div class="example-icon"></div>
                  <div class="ip-address-count-desc">在线</div>
                  <div class="ip-address-count-num">{{ counts.online }}</div>
                </div>
                <div class="ip-address-count-item ip-address-count-item-offline">
                  <div class="example-icon"></div>
                  <div class="ip-address-count-desc">离线</div>
                  <div class="ip-address-count-num">{{ counts.offline }}</div>
                </div>
                <div v-if="counts.unknown > 0" class="ip-address-count-item ip-address-count-item-unknown">
                  <div class="example-icon"></div>
                  <div class="ip-address-count-desc">未知</div>
                  <div class="ip-address-count-num">{{ counts.unknown }}</div>
                </div>
                <div class="ip-address-count-item ip-address-count-item-unused">
                  <div class="example-icon"></div>
                  <div class="ip-address-count-desc">未使用</div>
                  <div class="ip-address-count-num">{{ counts.unused }}</div>
                </div>
              </div>
              <!-- <div class="divide-line"></div>
              <div class="ip-address-process-container">
                <div class="ip-address-process">
                  <div class="ip-address-process-online" :style="{ width: rate.onlinePercent }">
                  </div>
                  <div class="ip-address-process-offline" :style="{ width: rate.offlinePercent }">
                  </div>
                </div>
                <div class="ip-address-process-rate-container">
                  <div>在线率</div>
                  <div class="ip-address-process-rate">{{ rate.onlinePercentToFixed }}</div>
                </div>
              </div> -->
            </div>
            <div class="ip-address-status-list-container" v-if="ipList.length > 0">
              <div class="ip-address-status-list">
                <div class="ip-address-status-item-container" v-for="(item, index) in ipList" :key="index">
                  <hite-tooltip popper-class="common-tooltip ip-address-tooltip" :key="item.ip" :disabled="item.disabled"
                    placement="bottom-start" visibleArrow>
                    <div slot="content">
                      <div class="tooltip-form">
                        <div class="tooltip-form-item">
                          <div class="tooltip-form-label">IP地址：</div>
                          <div class="tooltip-form-value">{{ item.ip }}</div>
                        </div>
                        <div class="tooltip-form-item">
                          <div class="tooltip-form-label">MAC地址：</div>
                          <div class="tooltip-form-value">{{ item.mac }}</div>
                        </div>
                        <div class="tooltip-form-item">
                          <div class="tooltip-form-label">资源类型：</div>
                          <div class="tooltip-form-value">{{ __getMetaLabel(item.metaClass) }}</div>
                        </div>
                        <div class="tooltip-form-item">
                          <div class="tooltip-form-label">资源名称：</div>
                          <div class="tooltip-form-value">{{ item.resourceLabel }}</div>
                        </div>
                        <div class="tooltip-form-item">
                          <div class="tooltip-form-label">接入设备：</div>
                          <div class="tooltip-form-value">{{ item.linkIp }}</div>
                        </div>
                        <div class="tooltip-form-item">
                          <div class="tooltip-form-label">接入端口：</div>
                          <div class="tooltip-form-value">{{ item.linkPort }}</div>
                        </div>
                        <div class="tooltip-form-item">
                          <div class="tooltip-form-label">接入Vlan：</div>
                          <div class="tooltip-form-value">{{ item.linkVlan }}</div>
                        </div>
                        <div class="tooltip-form-item">
                          <div class="tooltip-form-label">准入：</div>
                          <div class="tooltip-form-value"
                            :class="{ 'tooltip-form-value-green': item.whitelisted, 'tooltip-form-value-red': !item.whitelisted }">
                            {{ item.whitelisted ? "是" : "否" }}</div>
                        </div>
                        <div class="tooltip-form-item">
                          <div class="tooltip-form-label">在线状态：</div>
                          <div class="tooltip-form-value"
                            :class="{ 'tooltip-form-value-green': item.ipStatus === ONLINE_STATUS, 'tooltip-form-value-red': item.ipStatus === OFFLINE_STATUS }">
                            {{ item.ipStatus === ONLINE_STATUS ? "在线" : item.ipStatus === OFFLINE_STATUS ? "离线" : "" }}
                          </div>
                        </div>
                      </div>
                    </div>
                    <template v-if="index === 0">
                      <div class="ip-address-status-item ip-address-status-item-broadcasting">
                        <div class="ip-address-status-item-label">{{ index }}</div>
                      </div>
                    </template>
                    <template v-else-if="index === 255">
                      <div class="ip-address-status-item ip-address-status-item-net">
                        <div class="ip-address-status-item-label">{{ index }}</div>
                      </div>
                    </template>
                    <template v-else>
                      <div class="ip-address-status-item" :class="getItemClass(item)">
                        <div class="ip-address-status-item-label">{{ index }}</div>
                        <div class="ip-address-status-item-whitelisted" :class="getItemWhitelistedClass(item)"></div>
                      </div>
                    </template>
                  </hite-tooltip>
                </div>
              </div>
              <div class="ip-address-status-list-sidebar">
                <div class="ip-address-status-list-sidebar-label" v-for="sidebarItem in subNetGroup"
                  :key="sidebarItem.id">
                  {{ sidebarItem.label }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </left-right-template>
    <hite-beeper type="websocket" topics="ip_scan" @beep="refresh"></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.ipManagement-container {
  font-size: 14px;
}

::v-deep {

  .el-dialog {
    border-radius: 8px;

    .el-dialog__body {
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
    }
  }

  .el-tabs.el-tabs--top {
    .el-tabs__header {
      margin-bottom: 0;

      .el-tabs__item {
        height: 36px;
        line-height: 36px;
        padding: 0;

        .label__customize {
          display: inline-block;
          padding: 0 16px;
          font-weight: 400 !important;
        }
      }
    }
  }

  .custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    overflow: hidden;

    .label-icon {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;

      .node-icon .iconfont {
        background: #ffffff;
        border-radius: 2px;
      }
    }

    .node-btns {
      display: none;
      align-items: center;
    }

    &:hover {
      .node-btns {
        display: flex;
      }
    }
  }
}

.tree-wrapper {
  flex: 1;
  overflow: auto;
}

.right-flexible-wrapper {
  display: flex;
  flex-direction: column;

  .main-table-container {
    width: 100%;
  }
}

.ip-address-container {
  overflow: auto;
  flex: 1;

  .ip-address-statistics {
    display: flex;
    margin-top: 21px;
    font-size: 14px;
    color: var(--basic-font-color);
    line-height: 22px;

    .ip-address-count {
      display: flex;

      .ip-address-count-item {
        display: flex;
        align-items: center;
        margin-left: 16px;

        &:first-child {
          margin-left: 0;
        }

        .example-icon {
          margin-left: 8px;
          width: 10px;
          height: 10px;
          background: #F2F2F2;
          border-radius: 2px;
        }

        .ip-address-count-desc {
          margin-left: 4px;
          white-space: nowrap;
        }

        .ip-address-count-num {
          margin-left: 8px;
        }
      }

      .ip-address-count-item-online {
        .example-icon {
          background: var(--el-progress-bar-green);
        }
      }

      .ip-address-count-item-offline {
        .example-icon {
          background: var(--el-progress-bar-red);
        }
      }

      .ip-address-count-item-unknown {
        .example-icon {
          background: var(--ip-address-status-unknown-item-bg-color);
        }
      }

      .ip-address-count-item-unused {
        .example-icon {
          background: var(--ip-address-status-item-bg-color);
        }
      }
    }

    .divide-line {
      width: 1px;
      height: 20px;
      background: var(--leftside-body-border-color);
      margin: 0 24px;
    }

    .ip-address-process-container {
      flex: 1;
      display: flex;
      align-items: center;

      .ip-address-process {
        flex: 1;
        max-width: 600px;
        min-width: 200px;
        background: var(--ip-address-status-progress-outer-bg);
        height: 16px;
        border-radius: 4px;
        position: relative;
        overflow: hidden;

        .ip-address-process-online {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          z-index: 2;
          background: var(--el-progress-bar-green);
        }

        .ip-address-process-offline {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          z-index: 1;
          background: var(--el-progress-bar-red);
        }
      }

      .ip-address-process-rate-container {
        display: flex;
        white-space: nowrap;
        margin-left: 4px;

        .ip-address-process-rate {
          font-weight: 600;
          margin-left: 4px;
        }
      }
    }
  }

  .ip-address-status-list-container {
    display: flex;
    margin-top: 13px;
    margin-bottom: 13px;
    width: fit-content;

    .ip-address-status-list-sidebar {
      display: grid;
      grid-template-rows: repeat(13, 1fr);
      grid-gap: 8px 4px;
      padding: 8px 0;
      font-size: 14px;

      .ip-address-status-list-sidebar-label {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        color: var(--basic-font-color);
        white-space: nowrap;
      }
    }

    .ip-address-status-list {
      background: var(--ip-address-status-bg-color);
      padding: 8px;
      margin-left: 8px;
      margin-right: 8px;
      display: grid;
      grid-gap: 8px 4px;
      grid-template-columns: repeat(20, 1fr);
      grid-template-rows: repeat(13, 1fr);
      transform: translateZ(0);

      .ip-address-status-item-container {
        width: 50px;
        height: 34px;
        display: flex;
        align-items: center;
        justify-content: center;

        .ip-address-status-item {
          width: 100%;
          height: 34px;
          background: var(--ip-unused-url) no-repeat;
          background-size: cover;
          color: var(--basic-font-color);
          border-radius: 4px;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          position: relative;

          &.ip-address-status-item-online {
            background: url(/static/images/ip/ip-online.svg) no-repeat;
          }

          &.ip-address-status-item-offline {
            background: url(/static/images/ip/ip-offline.svg) no-repeat;
            color: #ffffff;
          }

          &.ip-address-status-item-unknown {
            background: url(/static/images/ip/ip-unknown.svg) no-repeat;
            color: #ffffff;
          }

          &.ip-address-status-item-broadcasting {
            background: var(--ip-start-end-url) no-repeat;
          }

          &.ip-address-status-item-net {
            background: var(--ip-start-end-url) no-repeat;
          }

          .ip-address-status-item-label {
            height: 30px;
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .ip-address-status-item-whitelisted {
            display: none;
            position: absolute;
            z-index: 1;
            left: 0;
            right: 0;
            bottom: 0;
            top: 0;

            &.ip-address-status-item-online-whitelisted {
              display: block;
              background: url(/static/images/ip/ip-online-whitelisted.svg) no-repeat;
            }

            &.ip-address-status-item-offline-whitelisted {
              display: block;
              background: url(/static/images/ip/ip-offline-whitelisted.svg) no-repeat;
            }

            &.ip-address-status-item-unknown-whitelisted {
              display: block;
              background: url(/static/images/ip/ip-unknown-whitelisted.svg) no-repeat;
            }
          }

        }
      }
    }
  }
}

.dialog-wrapper {
  padding: 16px 24px 8px;

  .hite-form .el-form-item {
    margin-bottom: 8px;
    padding-right: 36px !important;
  }

  .main-table-container {
    ::v-deep {
      .el-radio-button .el-radio-button__inner {
        padding: 0 8px;
      }

      .filter-group {
        .el-row {
          margin-top: 0 !important;
        }
      }

      .table-content {
        border-bottom: none;
      }
    }
  }
}

.tooltip-form {
  width: 280px;
  max-height: 400px;
  overflow-y: auto;
  padding: 12px 18px;

  .tooltip-form-item {
    display: flex;
    line-height: 22px;
    margin-top: 8px;

    &:first-child {
      margin-top: 0;
    }

    .tooltip-form-label {
      font-size: 14px;
      font-weight: 600;
      white-space: nowrap;
    }

    .tooltip-form-value {
      word-break: break-all;

      &.tooltip-form-value-green {
        color: var(--el-progress-bar-green);
      }

      &.tooltip-form-value-red {
        color: var(--el-progress-bar-red);
      }
    }
  }
}
</style>

<style lang="scss">
.ip-address-tooltip {
  padding: 0;
}
</style>
