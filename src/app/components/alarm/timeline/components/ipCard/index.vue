<template>
  <div class="ip-card card">
    <div class="line"></div>
    <div
      class="alarm-level-icon"
      :class="[getLevelStatusOuterBorder({ data })]"
    >
      <div
        class="alarm-level-icon-inner"
        :class="[getAlarmLevelColor({ data })]"
      >
        !
      </div>
    </div>
    <div class="main">
      <div class="header">
        <div class="time">
          <hite-cell-tooltip :value="formateDate({ time: data.alarmTime })" />
        </div>
        <div class="alarm-label common-label">
          <div class="label">告警名称：</div>
          <div class="value">
            <hite-cell-tooltip
              :value="data.alarmLabel"
              :is-link="$hasPermission('monitor:alarm:view')"
              @click="toAlarmDetail({ data })"
            />
          </div>
        </div>
      </div>
      <div class="body">
        <hite-row :gutter="10">
          <hite-col :span="8">
            <div class="alarm-type common-label">
              <div class="label">告警类型：</div>
              <div class="value">
                <hite-cell-tooltip
                  :value="
                    __translateByEnum('monitor_detector_type', data.alarmType)
                  "
                />
              </div>
            </div>
          </hite-col>
          <hite-col :span="16">
            <div class="resource-label common-label">
              <div class="label">资源名称：</div>
              <div class="value">
                <hite-cell-tooltip
                  :value="data.resourceLabel"
                  is-link
                  @click="toResourceDetail({ data })"
                />
              </div>
            </div>
          </hite-col>
          <hite-col :span="24">
            <div class="whitelist-content common-label">
              <div class="label">准入名单：</div>
              <div class="value">
                <hite-cell-tooltip :value="getWhitelistedContent({ data })" />
              </div>
            </div>
          </hite-col>
          <hite-col :span="24">
            <div class="current-data common-label">
              <div class="label">当前数据：</div>
              <div class="value">
                <hite-cell-tooltip :value="getIpAlarmCurrentValue({ data })" />
              </div>
            </div>
          </hite-col>
        </hite-row>
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.ip-card {
  font-size: 14px;
  color: var(--basic-font-color);
  width: 100%;
  height: 100%;
  display: flex;
  position: relative;
  padding-bottom: 16px;
  .line {
    position: absolute;
    z-index: 1;
    width: 2px;
    left: 25px;
    top: 0;
    bottom: 0;
    background-color: var(--alarm-alarm-item-line-after-bg);
  }
  .alarm-level-icon {
    position: absolute;
    top: 0;
    left: 15px;
    background: var(--dashboard-chart-bg);
    border-radius: 50%;
    height: 22px;
    width: 22px;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    .alarm-level-icon-inner {
      border-radius: 50%;
      color: #fff;
      font-size: 12px;
      height: 16px;
      line-height: 14px;
      padding: 0;
      text-align: center;
      width: 16px;
      &.default {
        background: #52bc47;
      }
    }
  }
  .main {
    flex: 1;
    position: relative;
    z-index: 2;
    overflow: hidden;
    margin-left: 48px;
    padding-right: 9px;
    .common-label {
      flex: 1;
      display: flex;
      overflow: hidden;
      .label {
        font-weight: 600;
        line-height: 22px;
      }
      .value {
        flex: 1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 22px;
      }
    }
    .header {
      display: flex;
      line-height: 22px;
      .alarm-label {
        margin-left: 16px;
      }
    }
    .body {
      margin-top: 8px;
      border-radius: 4px;
      background-color: var(--alarm-alarm-item-body-content-bg);
      padding: 4px 7px 8px;
      ::v-deep {
        .el-col {
          margin-top: 8px;
        }
      }
    }
  }
}
</style>
