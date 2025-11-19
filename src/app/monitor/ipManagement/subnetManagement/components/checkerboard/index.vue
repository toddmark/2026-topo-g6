<template>
  <div class="ip-address-container" v-loading="finalLoading">
    <div class="loading-container">
      <div class="ip-address-statistics">
        <div class="ip-address-count">
          <div class="ip-address-count-item ip-address-count-item-online">
            <div class="ip-address-count-desc">在线</div>
            <div class="ip-address-count-detail">
              （
              <div class="ip-address-count-used">
                <div class="ip-address-count-icon"></div>
                <div class="ip-address-count-text">已分配</div>
                <div class="ip-address-count-num">{{ counts.online.used }}</div>
              </div>
              <div class="ip-address-count-unused">
                <div class="ip-address-count-icon"></div>
                <div class="ip-address-count-text">未分配</div>
                <div class="ip-address-count-num">
                  {{ counts.online.unused }}
                </div>
              </div>
              ）
            </div>
          </div>
          <div class="ip-address-count-item ip-address-count-item-offline">
            <div class="ip-address-count-desc">离线</div>
            <div class="ip-address-count-detail">
              （
              <div class="ip-address-count-used">
                <div class="ip-address-count-icon"></div>
                <div class="ip-address-count-text">已分配</div>
                <div class="ip-address-count-num">
                  {{ counts.offline.used }}
                </div>
              </div>
              <div class="ip-address-count-unused">
                <div class="ip-address-count-icon"></div>
                <div class="ip-address-count-text">未分配</div>
                <div class="ip-address-count-num">
                  {{ counts.offline.unused }}
                </div>
              </div>
              ）
            </div>
          </div>
          <div class="ip-address-count-item ip-address-count-item-unknown">
            <div class="ip-address-count-desc">未检测</div>
            <div class="ip-address-count-detail">
              （
              <div class="ip-address-count-used">
                <div class="ip-address-count-icon"></div>
                <div class="ip-address-count-text">已分配</div>
                <div class="ip-address-count-num">
                  {{ counts.unknown.used }}
                </div>
              </div>
              <div class="ip-address-count-unused">
                <div class="ip-address-count-icon"></div>
                <div class="ip-address-count-text">未分配</div>
                <div class="ip-address-count-num">
                  {{ counts.unknown.unused }}
                </div>
              </div>
              ）
            </div>
          </div>
        </div>
        <div class="not-used-switch-container">
          空闲IP
          <hite-switch
            v-model="form.isShowNeverUsed"
            class="not-used-switch"
            :active-value="true"
            :inactive-value="false"
            @change="changeNeverUsed"
          >
          </hite-switch>
        </div>
        <div v-if="form.isShowNeverUsed" class="offline-time-select-container">
          <offline-time-select v-model="form.durationDays" />
        </div>
        <scan-btn :node="node" :showTip="false" @start="start"></scan-btn>
      </div>
      <div class="ip-address-status-list-container" v-if="ipList.length > 0">
        <div class="ip-address-status-list-wrapper">
          <div class="ip-address-status-list">
            <div
              :class="getIpAddressStatusItemContainerCls({ data: item, index })"
              v-for="(item, index) in ipList"
              :key="index"
            >
              <hite-tooltip
                popper-class="common-tooltip ip-address-tooltip"
                :key="item.ip"
                :disabled="item.disabled"
                :enterable="false"
                placement="bottom-start"
                visibleArrow
              >
                <div slot="content">
                  <div class="tooltip-form">
                    <div class="tooltip-form-item">
                      <div class="tooltip-form-label">IP地址：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.ip" />
                      </div>
                    </div>
                    <div class="tooltip-form-item">
                      <div class="tooltip-form-label">MAC地址：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.mac" />
                      </div>
                    </div>
                    <div class="tooltip-form-item">
                      <div class="tooltip-form-label">MAC地址厂商：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.macManufacturer" />
                      </div>
                    </div>
                    <div class="tooltip-form-item">
                      <div class="tooltip-form-label">资源类型：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder
                          :value="__getMetaLabel(item.metaClass)"
                        />
                      </div>
                    </div>
                    <div class="tooltip-form-item">
                      <div class="tooltip-form-label">资源名称：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.resourceLabel" />
                      </div>
                    </div>
                    <div class="tooltip-form-item">
                      <div class="tooltip-form-label">接入设备：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.linkIp" />
                      </div>
                    </div>
                    <div class="tooltip-form-item">
                      <div class="tooltip-form-label">接入端口：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.linkPort" />
                      </div>
                    </div>
                    <div class="tooltip-form-item">
                      <div class="tooltip-form-label">接入Vlan：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.linkVlan" />
                      </div>
                    </div>
                    <div class="tooltip-form-item">
                      <div class="tooltip-form-label">准入：</div>
                      <hite-placeholder
                        :value="item.ipAccess === ACCESS ? '是' : '否'"
                        use-default-slot
                      >
                        <div
                          class="tooltip-form-value"
                          :class="{
                            'tooltip-form-value-green': item.ipAccess === ACCESS,
                            'tooltip-form-value-offline': item.ipAccess !== ACCESS,
                          }"
                        >
                          {{ item.ipAccess === ACCESS ? "是" : "否" }}
                        </div>
                      </hite-placeholder>
                    </div>
                    <div class="tooltip-form-item">
                      <div class="tooltip-form-label">绑定：</div>
                      <hite-placeholder
                        :value="item.ipBinding === BINDING ? '是' : '否'"
                        use-default-slot
                      >
                        <div
                          class="tooltip-form-value"
                          :class="{
                            'tooltip-form-value-green': item.ipBinding === BINDING,
                            'tooltip-form-value-offline': item.ipBinding !== BINDING,
                          }"
                        >
                          {{ item.ipBinding === BINDING ? "是" : "否" }}
                        </div>
                      </hite-placeholder>
                    </div>
                    <div class="tooltip-form-item">
                      <div class="tooltip-form-label">在线状态：</div>
                      <hite-placeholder
                        :value="getIpStatusValue({ data: item })"
                        use-default-slot
                        style="overflow: hidden"
                      >
                        <div
                          class="tooltip-form-value"
                          :class="getTooltipIpStatusCls(item)"
                        >
                          <span>{{
                            __translateByEnum(
                              "ip_monitor_status",
                              item.ipStatus
                            )
                          }}</span>
                          <span
                            v-if="isShowLastType({ data: item, vm: this })"
                            class="tooltip-form-value-last-type"
                          >
                            （{{
                              __translateByEnum("ip_check_type", item.lastType)
                            }}）
                          </span>
                        </div>
                      </hite-placeholder>
                    </div>
                    <div v-if="item.bizBusiness" class="tooltip-form-item">
                      <div class="tooltip-form-label">业务分类：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder
                          :value="
                            __translateByEnum('business_type', item.bizBusiness)
                          "
                        />
                      </div>
                    </div>
                    <div v-if="item.bizDepartment" class="tooltip-form-item">
                      <div class="tooltip-form-label">使用部门：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.bizDepartment" />
                      </div>
                    </div>
                    <div v-if="item.bizUser" class="tooltip-form-item">
                      <div class="tooltip-form-label">使用人员：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.bizUser" />
                      </div>
                    </div>
                    <div v-if="item.bizLabel" class="tooltip-form-item">
                      <div class="tooltip-form-label">设备名称：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.bizLabel" />
                      </div>
                    </div>
                    <div v-if="item.bizType" class="tooltip-form-item">
                      <div class="tooltip-form-label">设备类型：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.bizType" />
                      </div>
                    </div>
                    <div v-if="item.bizLocation" class="tooltip-form-item">
                      <div class="tooltip-form-label">设备地理位置：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.bizLocation" />
                      </div>
                    </div>
                    <div v-if="item.bizComment" class="tooltip-form-item">
                      <div class="tooltip-form-label">备注：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder :value="item.bizComment" />
                      </div>
                    </div>
                    <div
                      v-if="
                        [OFFLINE_STATUS, NEVER_ONLINE_STATUS].includes(
                          item.ipStatus
                        )
                      "
                      class="tooltip-form-item"
                    >
                      <div class="tooltip-form-label">离线时长：</div>
                      <div class="tooltip-form-value">
                        <hite-placeholder
                          :value="formatDuration(item.offlineTime, Date.now())"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <template v-if="index === 0">
                  <div
                    class="ip-address-status-item ip-address-status-item-broadcasting"
                  >
                    <div class="ip-address-status-item-label">{{ index }}</div>
                  </div>
                </template>
                <template v-else-if="index === 255">
                  <div
                    class="ip-address-status-item ip-address-status-item-net"
                  >
                    <div class="ip-address-status-item-label">{{ index }}</div>
                  </div>
                </template>
                <template v-else>
                  <div
                    class="ip-address-status-item ip-address-status-item-useful"
                    :class="getItemClass(item)"
                    @contextmenu.prevent="(e) => showContextMenu({ e, item })"
                    @click="() => openMonitorStatusDialog({ data: item })"
                  >
                    <div class="ip-address-status-item-label">{{ index }}</div>
                    <div
                      class="ip-address-status-item-whitelisted"
                      :class="getItemWhitelistedClass(item)"
                    ></div>
                    <div
                      class="ip-address-status-item-used"
                      :class="getItemUsedClass(item)"
                    ></div>
                  </div>
                </template>
              </hite-tooltip>
            </div>
          </div>
        </div>
        <div class="ip-address-status-list-sidebar">
          <div
            class="ip-address-status-list-sidebar-label"
            v-for="sidebarItem in subNetGroup"
            :key="sidebarItem.id"
          >
            {{ sidebarItem.label }}
          </div>
        </div>
      </div>
      <description v-show="!finalLoading" :node="node" />
    </div>
    <ip-allocate-dialog
      v-if="ipAllocateDialogConfig.visible"
      :visible="ipAllocateDialogConfig.visible"
      :list="ipAllocateDialogConfig.list"
      @close="closeIpAllocateDialog"
    ></ip-allocate-dialog>

    <monitor-status-dialog
      v-if="monitorStatusDialogCfg.visible"
      :visible="monitorStatusDialogCfg.visible"
      :ip="monitorStatusDialogCfg.ip"
      :title="`${monitorStatusDialogCfg.ip} 最近状态`"
      :defaultSource="SOURCE_IP"
      @close="closeMonitorStatusDialog"
    />

    <position-tooltip
      :show="menuProps.visible"
      :x="menuProps.x"
      :y="menuProps.y"
      :offsetX="5"
      :offsetY="10"
    >
      <div class="custom-menus">
        <ul>
          <li key="ping" @click="openPingDialog">Ping测试</li>
          <li key="ipAllocate" @click="openIpAllocateDialog">IP分配</li>
          <li
            v-if="menuProps.isShowCancelAllocate"
            key="cancelAllocate"
            @click="handleCancelAllocate"
          >
            取消分配
          </li>
        </ul>
      </div>
    </position-tooltip>

    <tools-dialog :config="act"></tools-dialog>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.ip-address-container {
  overflow: auto;
  height: 100%;

  .loading-container {
    width: fit-content;
  }

  .ip-address-statistics {
    display: flex;
    margin-top: 12px;
    margin-left: 24px;
    font-size: 14px;
    color: var(--basic-font-color);
    white-space: nowrap;

    .ip-address-count {
      display: flex;

      .ip-address-count-item {
        display: flex;
        align-items: center;
        margin-left: 8px;

        &:first-child {
          margin-left: 0;
        }

        .ip-address-count-desc {
          white-space: nowrap;
        }

        .ip-address-count-detail {
          display: flex;

          .ip-address-count-used,
          .ip-address-count-unused {
            display: flex;
            justify-content: center;
            align-items: center;
          }

          .ip-address-count-used {
            margin-left: 5px;
          }

          .ip-address-count-unused {
            margin-left: 8px;
          }

          .ip-address-count-num {
            margin-left: 2px;
          }

          .ip-address-count-text {
            margin-left: 2px;
          }
        }

        .ip-address-count-icon {
          width: 21px;
          height: 14px;
          background-size: 100% 100%;
          background-repeat: no-repeat;
        }
      }

      .ip-address-count-item-online {
        .ip-address-count-desc {
          color: var(--ip-online-font-color);
        }
        .ip-address-count-used {
          .ip-address-count-icon {
            background-image: var(--ip-online-used-example-url);
          }
        }
        .ip-address-count-unused {
          .ip-address-count-icon {
            background-image: var(--ip-online-unused-example-url);
          }
        }
      }

      .ip-address-count-item-offline {
        .ip-address-count-desc {
          color: var(--ip-offline-font-color);
        }
        .ip-address-count-used {
          .ip-address-count-icon {
            background-image: var(--ip-offline-used-example-url);
          }
        }
        .ip-address-count-unused {
          .ip-address-count-icon {
            background-image: var(--ip-offline-unused-example-url);
          }
        }
      }

      .ip-address-count-item-unknown {
        .ip-address-count-desc {
          color: var(--ip-unknown-font-color);
        }
        .ip-address-count-used {
          .ip-address-count-icon {
            background-image: var(--ip-unknown-used-example-url);
          }
        }
        .ip-address-count-unused {
          .ip-address-count-icon {
            background-image: var(--ip-unknown-unused-example-url);
          }
        }
      }
    }

    .not-used-switch-container {
      display: flex;
      align-items: center;
      margin-left: 8px;
      margin-right: 8px;
      .not-used-switch {
        margin-left: 4px;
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
    }
  }

  .ip-address-status-list-container {
    display: flex;
    margin-top: 8px;
    margin-left: 24px;
    margin-bottom: 16px;
    width: fit-content;

    .ip-address-status-list-sidebar {
      display: grid;
      grid-template-rows: repeat(13, 1fr);
      grid-gap: 10px 10px;
      font-size: 14px;

      .ip-address-status-list-sidebar-label {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        color: var(--basic-font-color);
        white-space: nowrap;
      }
    }

    .ip-address-status-list-wrapper {
      margin-right: 13px;
    }

    .ip-address-status-list {
      display: grid;
      grid-gap: 10px 10px;
      grid-template-columns: repeat(20, 1fr);
      grid-template-rows: repeat(13, 1fr);
      transform: translateZ(0);

      .ip-address-status-item-container {
        width: 50px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        &.ip-address-status-item-container__ever-online {
          opacity: 0.2;
        }

        .ip-address-status-item {
          width: 100%;
          height: 40px;
          background: var(--ip-unknown-url) no-repeat;
          background-size: cover;
          color: var(--basic-font-color);
          border-radius: 4px;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          position: relative;
          user-select: none;

          &.ip-address-status-item-useful {
            cursor: pointer;
          }

          &.ip-address-status-item-online {
            background: var(--ip-online-url) no-repeat;
          }

          &.ip-address-status-item-offline {
            background: var(--ip-offline-url) no-repeat;
          }

          &.ip-address-status-item-unknown {
            background: var(--ip-unknown-url) no-repeat;
          }

          &.ip-address-status-item-broadcasting {
            background: var(--ip-start-end-url) no-repeat;
            color: #ffffff;
          }

          &.ip-address-status-item-net {
            background: var(--ip-start-end-url) no-repeat;
            color: #ffffff;
          }

          .ip-address-status-item-label {
            height: 36px;
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .ip-address-status-item-used {
            display: none;
            position: absolute;
            z-index: 1;
            right: 0;
            bottom: 0;
            width: 50px;
            height: 40px;
            background: var(--ip-used) no-repeat;

            &.ip-address-status-item-used-truely {
              display: block;
            }
          }

          .ip-address-status-item-whitelisted {
            display: none;
            position: absolute;
            z-index: 1;
            right: 0;
            top: 0;
            width: 50px;
            height: 40px;
            background: var(--ip-whitelisted) no-repeat;

            &.ip-address-status-item-whitelisted-truely {
              display: block;
            }
          }
        }
      }
    }
  }
}

/* 自定义右键菜单 */
.custom-menus {
  width: 150px;
  box-shadow: var(--tags-view-custom-menu-box-shadow);
  border-radius: 4px;
  background-color: var(--tags-view-custom-menu-bg);
  ul {
    padding-left: 0;
    margin: 0;
    padding-top: 4px;
    padding-bottom: 4px;
  }
  li {
    border-radius: 4px;
    font-size: 14px;
    font-weight: 400;
    padding: 12px;
    color: var(--tags-view-custom-menu-ul-li-color);
    cursor: pointer;
    list-style-type: none;
    &:hover {
      background: var(--tags-view-custom-menu-ul-bg);
      border-radius: 4px;
    }
  }
}

.tooltip-form {
  width: 300px;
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

    .tooltip-form-value-last-type {
      color: var(--basic-font-color);
    }

    .tooltip-form-value {
      word-break: break-all;
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;

      &.tooltip-form-value-green {
        color: var(--el-progress-bar-green);
      }

      &.tooltip-form-value-offline {
        color: var(--ip-offline-font-color);
      }

      &.tooltip-form-value-unknown {
        color: var(--ip-unknown-font-color);
      }
    }
  }
}
</style>

<style lang="scss">
.ip-address-tooltip {
  padding: 0;
  pointer-events: none !important;
}
</style>
