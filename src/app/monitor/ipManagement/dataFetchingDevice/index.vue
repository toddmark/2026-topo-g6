<template>
  <div class="container ipManagement-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryIpList">
          <template #headers>
            <hite-button type="primary" @click="openConfigDialog" permission="monitor:dataFetchingDevice:config">配置</hite-button>
            <hite-button type="primary" @click="moveSelectionOut" permission="monitor:dataFetchingDevice:config">移出</hite-button>
          </template>
          <template v-slot:row="data">
            <template v-if="data.column.name == 'devStatus'">
              <template v-if="data.row.devStatus">
                <div
                  :class="data.row.devStatus === 'normal' ? 'green-column' : data.row.devStatus === 'error' ? 'red-column' : ''">
                  <hite-enum :value="data.row.devStatus" enum="dev_status"></hite-enum>
                </div>
              </template>
              <template v-else>-</template>
            </template>
            <template v-else-if="data.column.name == 'ipStatus'">
              <template v-if="data.row.ipStatus">
                <div
                  :class="data.row.ipStatus === '1' ? 'green-column' : data.row.ipStatus === '0' ? 'red-column' : ''">
                  <hite-enum :value="data.row.ipStatus" enum="ip_monitor_status"></hite-enum>
                </div>
              </template>
              <template v-else>-</template>
            </template>
            <template v-else-if="data.column.name == 'refreshTime'">
              {{ data.row.refreshTime ? __formatTime(data.row.refreshTime, "YYYY-MM-DD HH:mm:ss") : '-' }}
            </template>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog class="common-dialog coll-management-config-dialog" :visible.sync="configDialog.visible" title="采集配置"
      width="1200px" height="80%" :show-close="true" @closed="configDialogClosed">
      <div class="dialog-content" v-loading="configDialog.loading">
        <div class="sync-left">
          <div class="sync-body">
            <div class="body-title">待选资源</div>
            <hite-main-table ref="toBeSelectedTable" v-model="configDialog.toBeSelectedTableConfig"
              v-if="configDialog.visible" :pagination-brief="true" :immediate="false"
              :page="configDialog.toBeSelectedPage" @load="queryToBeSelectedList" @selectionChange="toBeSelectedChange">
            </hite-main-table>
          </div>
        </div>
        <div class="sync-middle">
          <hite-button class="sync-middle-btn" :disabled="moveToRightBtnDisabled" @click="addResource"><i
              class="el-icon-arrow-right"></i></hite-button>
          <hite-button class="sync-middle-btn" :disabled="moveToLeftBtnDisabled" @click="batchDelSelResource"><i
              class="el-icon-arrow-left"></i></hite-button>
        </div>
        <div class="sync-right">
          <div class="sync-body">
            <div class="body-title">已选资源</div>
            <div class="right-table-container">
              <hite-main-table ref="selectedTable" :pagination-brief="true" :searchBar="false" :immediate="false"
                :config="configDialog.selectedTableConfig" :page="configDialog.selectedPage" @load="querySelectedList"
                @selectionChange="selectedChange">
              </hite-main-table>
            </div>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer" v-loading="configDialog.loading" element-loading-text=" "
        element-loading-spinner=" ">
        <hite-button type="default" @click="cancelConfigDialog">取消</hite-button>
        <hite-button :loading="configDialog.confirmBtnLoading" @click="confirmConfigDialog">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper type="websocket" topics="ip_scan_switch_config" @beep="refresh"></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
::v-deep {
  .static-table-container .static-table-wrapper .el-table__expanded-cell[class*="cell"] {
    padding: 8px 8px 8px 46px;

    &>div {
      border: none;
    }
  }
}
</style>

<style lang="scss" scoped>
.dialog-content {
  height: 557px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .sync-left,
  .sync-right {
    flex: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .sync-left {
    .sync-left-top {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .sync-label {
        white-space: nowrap;
        color: var(--basic-font-color);
        font-size: 14px;
        font-weight: 400;
        margin-right: 5px;
      }
    }
  }

  .sync-right {
    .right-table-container {
      flex: 1;
      overflow: hidden;
    }
  }

  .sync-body {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;

    .body-title {
      height: 36px;
      border: 1px solid var(--static-table-wrapper-border-color);
      border-bottom: 0 none;
      padding-left: 12px;
      padding-right: 12px;
      font-size: 14px;
      font-weight: 400;
      color: var(--basic-font-color);
      line-height: 36px;
    }

    .del-div {
      padding: 5px 11px 5px 11px;
      border: 1px solid var(--static-table-wrapper-border-color);
      border-bottom: 0 none;
    }
  }

  .sync-middle {
    margin-left: 24px;
    margin-right: 24px;
    display: flex;
    flex-direction: column;

    .sync-middle-btn {
      width: 40px;
      height: 36px;
      border-radius: 4px 4px 4px 4px;
      cursor: pointer;
      text-align: center;
      min-width: unset !important;
      padding: 0;
    }

    .el-button+.el-button {
      margin-left: 0;
      margin-top: 4px;
    }
  }

  .main-table-container {
    flex: 1;
    overflow: auto;
    border: 0 none;

    ::v-deep {
      .btn-group {
        margin: 0;
        padding: 8px 11px;
        border: 1px solid var(--static-table-wrapper-border-color);
        border-bottom: 0 none;

        .el-radio-button .el-radio-button__inner {
          padding: 0 7px;
        }
      }

      .filter-group {
        .el-row {
          margin-top: 8px;
          padding-left: 7px;

          &:first-child {
            margin-top: 0;
          }

          .el-col {
            padding-left: 4px !important;
            padding-right: 0 !important;
          }
        }
      }

      div.search-group {
        padding: 8px 11px;

        .el-button {
          padding-left: 7px;
          padding-right: 7px;
        }
      }

      .input-with-select {
        width: 360px;
      }

      .table-content {
        border: 1px solid var(--static-table-wrapper-border-color);
        overflow-x: hidden;
      }
    }
  }

  ::v-deep {
    .static-table-container {
      .table-wrapper {
        margin-right: -1px;

        .static-table-wrapper {
          border: 0 none;

          &::after {
            width: 0;
            height: 0;
            display: none;
          }
        }
      }
    }

    .main-table-container {
      .filter-group {
        overflow: hidden;
        border-right: 1px solid var(--static-table-wrapper-border-color);
        border-left: 1px solid var(--static-table-wrapper-border-color);

        &>.el-row {
          margin-left: 0 !important;
          margin-right: 0 !important;
        }
      }

      .search-group {
        border-right: 1px solid var(--static-table-wrapper-border-color);
        border-left: 1px solid var(--static-table-wrapper-border-color);
        margin: 0;
        padding: 10px;
      }

      .pagination {
        border: 1px solid var(--static-table-wrapper-border-color);
        border-top: none;
      }
    }
  }
}
</style>
