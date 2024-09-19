<template>
  <div class="container ipManagement-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="queryIpList"
        >
          <template #headers>
            <hite-button
              type="primary"
              @click="openIpScanDialog"
              permission="monitor:dataFetchingDevice:config"
              >IP扫描</hite-button
            >
          </template>
          <template v-slot:row="data">
            <template v-if="data.column.name == 'devStatus'">
              <template v-if="data.row.devStatus">
                <div
                  :class="
                    data.row.devStatus === 'normal'
                      ? 'green-column'
                      : data.row.devStatus === 'error'
                      ? 'red-column'
                      : ''
                  "
                >
                  <hite-enum
                    :value="data.row.devStatus"
                    enum="dev_status"
                  ></hite-enum>
                </div>
              </template>
              <template v-else>-</template>
            </template>
            <template v-else-if="data.column.name == 'ipStatus'">
              <template v-if="data.row.ipStatus">
                <div
                  :class="
                    data.row.ipStatus === '1'
                      ? 'green-column'
                      : data.row.ipStatus === '0'
                      ? 'red-column'
                      : ''
                  "
                >
                  <hite-enum
                    :value="data.row.ipStatus"
                    enum="ip_monitor_status"
                  ></hite-enum>
                </div>
              </template>
              <template v-else>-</template>
            </template>
            <template v-else-if="data.column.name == 'refreshTime'">
              {{
                data.row.refreshTime
                  ? __formatTime(data.row.refreshTime, "YYYY-MM-DD HH:mm:ss")
                  : "-"
              }}
            </template>
          </template>
        </hite-main-table>
      </div>
    </div>
    <ip-scan-dialog
      v-if="ipScanDialogVisible"
      :visible="ipScanDialogVisible"
      @close="closeIpScanDialog"
    ></ip-scan-dialog>
    <hite-beeper
      type="websocket"
      topics="ip_scan_switch_config"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped></style>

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

    .el-button + .el-button {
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

        & > .el-row {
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

      .static-table-container {
        height: auto;
      }

      .pagination {
        border: 1px solid var(--static-table-wrapper-border-color);
        border-top: none;
      }
    }
  }
}
</style>
