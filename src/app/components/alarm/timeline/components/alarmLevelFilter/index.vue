<template>
  <div class="alarm-level-filter">
    <template v-for="opt in options">
      <div
        class="alarm-level"
        :class="{ active: value.includes(opt.value) }"
        :key="opt.value"
        @click="toggleCheck({ opt })"
      >
        <div class="alarm-level-count">
          <turn-page
            :value="opt.count"
            :color="__getAlarmLevelColorValue(opt.value)"
            :moreColor="__getAlarmLevelColorValue(opt.value)"
          />
        </div>
        <div class="alarm-level-label">
          <span>{{ opt.label }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.alarm-level-filter {
  padding: 5px 12px 6px 14px;
  height: 92px;
  background: var(--alarm-chart-head-bg);
  display: flex;
  align-items: center;
  .alarm-level {
    flex: 1;
    min-width: 66px;
    padding-top: 5px;
    margin-left: 2px;
    margin-right: 2px;
    text-align: center;
    cursor: pointer;

    &.active {
      background: rgba(57, 173, 255, 0.1);
    }

    .alarm-level-count {
      margin: 0 auto;
      width: 66px;
      position: relative;

      .more {
        line-height: 10px;
        font-size: 8px;
        color: var(--basic-font-color);
        position: absolute;
        top: 4px;
        right: 4px;
        z-index: 99;

        &.normal {
          color: #52bc47;
        }
      }
    }

    .alarm-level-label {
      height: 22px;
      font-size: 14px;
      font-weight: 400;
      color: var(--basic-font-color);
      line-height: 22px;
      margin-top: 2px;
      display: inline-block;
      position: relative;
      max-width: 100%;
      text-align: center;

      span {
        display: inline-block;
        width: 100%;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
    }
  }
}
</style>
