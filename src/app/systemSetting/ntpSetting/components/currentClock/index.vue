<template>
  <div class="current-clock">
    <div class="icon">
      <img src="/static/images/ntp/time.svg" alt="当前系统时间" />
    </div>
    <div class="time-content">
      <div class="title">当前系统时间</div>
      <div class="time">
        <hite-placeholder :value="time" use-default-slot>
          <hite-real-time-clock :time="time" />
        </hite-placeholder>
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.current-clock {
  background: var(--ntp-current-clock-bg);
  border-radius: 8px;
  padding: 16px 107px;
  display: flex;
  align-items: center;
  .icon {
    width: 60px;
    height: 48px;
    img {
      width: 100%;
      height: 100%;
    }
  }
  .time-content {
    margin-left: 10px;
    .title {
      font-size: 14px;
      color: var(--basic-font-color);
      line-height: 22px;
      font-weight: 400;
    }
    .time {
      font-weight: 500;
      font-size: 24px;
      color: var(--basic-font-color);
      line-height: 32px;
    }
  }
}
</style>
