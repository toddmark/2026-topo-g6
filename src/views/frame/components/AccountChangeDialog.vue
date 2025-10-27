<template>
  <hite-dialog
    title="提示"
    :visible.sync="accountChangeVisible"
    width="400px"
    custom-class="account-change-dialog"
    @close="onClose">
    <p class="text">
      <svg-icon
        icon-class="blue-warn2"
        style="width: 24; height: 24; vertical-align: middle"
        class-name="blue-warn"
      />
      <span class="desc">当前账户信息变动需要登出系统，是否立即执行？</span>
    </p>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="onLater">稍后执行</hite-button>
      <hite-button @click="onLogout">立即登出</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
export default {
  name: 'AccountChangeDialog',
  props: {
    value: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    accountChangeVisible: {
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
    onLater() {
      this.$emit('input', false);
    },
    onLogout() {
      this.$emit('logout');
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
