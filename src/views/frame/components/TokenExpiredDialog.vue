<template>
  <hite-dialog 
    title="提示" 
    :visible.sync="tokenExpiredVisible" 
    width="400px" 
    custom-class="account-change-dialog" 
    @close="onClose">
    <p class="text">
      <svg-icon
        icon-class="blue-warn2"
        style="width: 24; height: 24; vertical-align: middle"
        class-name="blue-warn"
      />
      <span class="desc">您的账号已于其它地点登录，请重新连接。</span>
    </p>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="onConfirm">确认</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
export default {
  name: 'TokenExpiredDialog',
  props: {
    value: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    tokenExpiredVisible: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit('input', val);
      }
    }
  },
  methods: {
    onClose() {
      this.$emit('input', false);
    },
    onConfirm() {
      this.$emit('confirm');
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep {
  .account-change-dialog {
    .text {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      margin: 0;
      padding: 32px 15px;

      .desc {
        margin-left: 8px;
        font-size: 14px;
        font-weight: 400;
        color: var(--basic-font-color);
        height: 20px;
        line-height: 20px;
      }
    }
  }
}
</style>