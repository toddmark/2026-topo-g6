<template>
  <div class="alarm-count">
    <div class="alarm-count-title">{{ title }}</div>
    <div class="alarm-count-content">
      <div
        class="alarm-count-content-item"
        v-for="(item, index) in formattedCount"
        :key="`${item}${index}`"
      >
        {{ item }}
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.alarm-count {
  .alarm-count-title {
    font-weight: bold;
    font-size: 24px;
    line-height: 24px;
    text-align: left;
    font-style: normal;
    text-transform: none;
    color: #ffffff;
    text-align: center;
  }

  .alarm-count-content {
    display: flex;
    align-items: center;
    margin-top: 10px;
    .alarm-count-content-item {
      font-weight: bold;
      font-size: 40px;
      line-height: 24px;
      font-style: normal;
      text-transform: none;
      color: #ffffff;
      width: 47px;
      height: 63px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-left: 4px;
      color: #ffcc7f;
      &:first-child {
        margin-left: 0;
      }
      background-image: url("~static/images/industrialScreen/highway/datongSouthOamCenter/alarm_count_bg.svg");
    }
  }
}
</style>
