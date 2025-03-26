<template>
  <div class="imported-log" v-loading="messageLoading">
    <left-right-template
      v-if="timelines.length > 0"
      :leftWidth="280"
      height="100%"
    >
      <div class="leftsideBody" slot="leftside">
        <div class="left-flexible-wrapper">
          <div :class="`timelines ${$$theme}`">
            <div
              class="timeline-item"
              :class="getTimelineItemCls({ line })"
              v-for="line in timelines"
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
              <div class="count">
                <div class="total">执行：{{ line.total }}</div>
                <div class="success">成功：{{ line.succeedCount }}</div>
                <div class="fail">失败：{{ line.failedCount }}</div>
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
              />
            </div>
          </div>
        </section>
      </div>
    </left-right-template>
    <hite-null-data v-else text="暂无数据" />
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
      }
    }
  }

  .imported-result-log {
    height: 100%;
    padding: 8px;
    .original-device-container {
      height: 55%;
    }
    .imported-device-container {
      height: 45%;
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
