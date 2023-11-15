<template>
  <div class="err-notice-wrapper" v-show="isOpen">
    <div class="err-notice">
      <div class="err-notice-close" @click="close">
        <i class="iconfont">&#xe62f;</i>
      </div>
      <div class="err-notice-icon">
        <svg-icon icon-class="wd-error-tip" style="height: 100%; width: 100%;"/>
      </div>
      <p>{{ msg }}</p>
    </div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';

   export default {
    name: 'barChart',
    data() {
      return {
        msg: "",
        isOpen: false,
        theme: 'dark'
      }
    },
    mounted() {
    },
    methods: {
      open(msg) {
        this.msg = msg
        this.isOpen = true
      },
      close() {
        this.isOpen = false
      }
    }
  }
</script>
<style lang="scss" scoped>
.err-notice-wrapper {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  .err-notice {
    position: absolute;
    width: 277px;
    height: 144px;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    background: var(--dashboard-err-notice-bg);
    box-shadow: var(--dashboard-err-notice-box-shadow);
    border-radius: 8px 8px 8px 8px;
    border: var(--dashboard-err-notice-border);
    .err-notice-close {
      position: absolute;
      width: 12px;
      height: 12px;
      top: 10px;
      right: 10px;
      text-align: center;
      cursor: pointer;
      .iconfont {
        color: #C0C4CC;
        font-size: 12px;
        line-height: 12px;
        vertical-align: top;
      }
    }
    .err-notice-icon {
      width: 62px;
      height: 50px;
      margin: 36px auto 0;
    }
    p {
      height: 22px;
      line-height: 22px;
      color: var(--basic-font-color);
      font-size: 14px;
      font-weight: 400;
      text-align: center;
      margin-top: 8px;
    }
  }
}
</style>