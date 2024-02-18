<template>
  <div class="err-notice-wrapper" v-show="isOpen">
    <div class="err-notice">
      <div class="err-notice-icon">
        <svg-icon icon-class="wd-error-tip" style="height: 100%; width: 100%;"/>
      </div>
      <p>{{ msg }}</p>
    </div>
  </div>
</template>
<script>
  export default {
    name: 'errNotice',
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
  z-index: 9999;
  background: var(--dashboard-err-notice-mask-bg);
  .err-notice {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    .err-notice-icon {
      width: 62px;
      height: 50px;
      margin: 0 auto;
    }
    p {
      height: 22px;
      line-height: 22px;
      color: var(--basic-font-color);
      font-size: 14px;
      font-weight: 400;
      text-align: center;
      margin: 8px auto 0px;
    }
  }
}
</style>