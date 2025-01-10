<template>
  <div class="alarm-audio-switch" v-show="alarmAudioSwitch">
    <span>告警语音播放中</span>
    <video class="alarm-audio-icon" width="50" height="20" autoplay loop>
      <source src="/static/images/alarm-audio-icon.webm" type="video/webm" />
    </video>
    <span class="skip" @click="debounceUtil.call(skip)">跳过</span>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.alarm-audio-switch {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 8px;
  font-size: 12px;
  color: #fff;
  min-width: 186px;
  height: 32px;
  background: #18385d;
  border-radius: 4px;
  border: 1px solid #213f63;
  .alarm-audio-icon {
    margin-left: 4px;
    margin-right: 4px;
  }
  .skip {
    color: #39adff;
    cursor: pointer;
  }
}
</style>
