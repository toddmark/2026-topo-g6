<template>
  <div class="imported-log" v-loading="messageLoading">
    <left-right-template
      v-if="timelines.length > 0"
      :leftWidth="200"
      height="100%"
    >
      <div class="leftsideBody" slot="leftside">
        <div class="left-flexible-wrapper">
          <div :class="`timelines ${$$theme}`">
            <div
              v-for="line in timelines"
              class="timeline-item"
              :class="getTimelineItemCls({ line })"
              :key="line.orderId"
              @click="handleTimelineClick({ line })"
            >
              <div class="timeline-item-header">
                <span class="date">{{ line.title }}</span>
                <el-tooltip
                  v-if="line.duration"
                  effect="dark"
                  content="耗时"
                  placement="top"
                >
                  <span class="duration">
                    <i class="iconfont">&#xe6ee;</i>{{ line.duration }}
                  </span>
                </el-tooltip>
              </div>
              <div v-if="line.status === 'processing'">执行中......</div>
              <div v-else class="count">
                <div class="success">
                  <span>成功：</span>
                  <hite-cell-tooltip
                    key="success"
                    class="success"
                    :value="line.succeedCount"
                  />
                </div>
                <div class="fail" @click="(e) => handleFailClick({ e, line })">
                  <span>失败：</span>
                  <hite-cell-tooltip
                    key="fail"
                    class="fail"
                    :value="line.failedCount"
                    use-default-slot
                    :is-link="line.failedCount > 0"
                  >
                    <span :class="getFailNumCls({ line })">{{
                      line.failedCount
                    }}</span>
                  </hite-cell-tooltip>
                </div>
              </div>
            </div>
          </div>
          <div class="message-loading" v-show="logLoading">
            <i class="el-icon-loading"></i>
          </div>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <section class="right-flexible-wrapper">
          <div class="imported-result-log">
            <template v-if="isSelectedLogProcessing">
              <div class="loading">
                <div class="loading-container">
                  <div class="loading-icon">
                    <hite-lottie :options="lottieOptions" />
                  </div>
                  <div class="loading-text">{{ loadingText }}</div>
                </div>
              </div>
            </template>
            <template v-else-if="isShowImportedResult">
              <div class="original-device-container">
                <log-origin-table
                  :selectedLog="selectedLog"
                  :recordId="recordId"
                  @select-row="handleSelectRow"
                  @cancel-loading="cancelLoading"
                />
              </div>
              <div class="imported-device-container">
                <imported-new-device-table
                  key="newDeviceTable"
                  ref="messagesTable"
                  :value="messages"
                  @refresh="refreshImportedDeviceTable"
                  @setLoading="setLoading"
                />
              </div>
            </template>
          </div>
        </section>
      </div>
    </left-right-template>
    <hite-null-data v-else text="暂无数据" />

    <ImportFailedDialog
      v-if="importFailedDialogCfg.visible"
      :visible="importFailedDialogCfg.visible"
      :title="importFailedDialogCfg.title"
      :recordId="importFailedDialogCfg.recordId"
      :orderId="importFailedDialogCfg.orderId"
      @close="closeImportFailedDialog"
    ></ImportFailedDialog>

    <hite-beeper
      v-if="isProcessing"
      type="websocket"
      topics="new_discovery_import_change"
      @beep="refresh"
    />
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.imported-log {
  color: var(--basic-font-color);
  height: 100%;
  .leftsideBody {
    background: var(--basic-bg-color);
    padding: 0;
  }
  .rightsideBody {
    padding: 0;
    height: 100%;
    .right-flexible-wrapper {
      height: 100%;
    }
  }

  .timelines {
    &.dark {
      .timeline-item {
        border: 1px solid #353843;
        background-color: #353843;
      }
    }

    .timeline-item {
      border: 1px solid #f9f9f9;
      background-color: #f9f9f9;
      &.selected {
        border-color: #39adff;
        background: var(--left-menu-item-active-bg);
      }
    }
  }

  .timeline-item {
    padding: 6px 4px 6px 8px;
    margin-top: 2px;
    cursor: pointer;
    &:first-child {
      margin-top: 0;
    }
    .timeline-item-header {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      .date {
        font-weight: 600;
        line-height: 22px;
      }
      .duration {
        margin-left: 14px;
        .iconfont {
          margin-right: 2px;
        }
      }
    }
    .count {
      display: flex;
      flex-wrap: wrap;
      margin-top: 2px;
      margin-left: -14px;
      & > div {
        min-width: 68px;
        margin-left: 14px;
        white-space: nowrap;
      }
      .success {
        color: #339f28;
      }
      .fail {
        color: #f84040;
        ::v-deep {
          .link-tooltip .link-tooltip-a {
            color: #f84040 !important;
          }
        }
        .fail-link {
          text-decoration: underline;
        }
      }
      .success,
      .fail {
        display: flex;
        align-items: center;
      }
    }
  }

  .imported-result-log {
    height: 100%;
    padding: 8px;
    position: relative;
    .original-device-container {
      height: 55%;
    }
    .imported-device-container {
      height: 45%;
    }

    .loading {
      position: absolute;
      z-index: 999;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      .loading-container {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 300px;
        background: var(--basic-bg-color);
        border-radius: 8px;
      }
      .loading-icon {
        width: 100%;
        height: 130px;
      }
      .loading-text {
        text-align: center;
        transform: translateY(-100%);
      }
    }
  }

  .message-loading {
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 10px 0;
  }
}
</style>
