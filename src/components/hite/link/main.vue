<template>
  <div>
    <div v-if="isUseInDialog && notLinkSwitch" class="hite-not-link">
      <slot></slot>
    </div>
    <template v-else>
      <el-link :type="type" :underline="underline" :disabled="disabled" :href="href" :icon="icon" @click="handleClick"
      style="position: absolute; z-index: 1; top: 50%; transform: translateY(-50%); color:#18AFFF" :style="border?{'margin-left':'12px'}:{}">
        <template v-slot:icon>
          <slot name="icon"></slot>
        </template>
        <template v-slot:default>
          <slot></slot>
        </template>
      </el-link>
      <el-input v-if="border" :readonly="true"></el-input>
    </template>
  </div>
</template>

<script>
  export default {
    name: 'HiteLink',
    props: {
      type: {
        type: String,
        default: 'primary'
      },
      underline: {
        type: Boolean,
        default: false
      },
      border: {
        type: Boolean,
        default: false
      },
      // 是否进行非链接判断
      notLinkSwitch: {
        type: Boolean,
        default: true,
      },
      disabled: Boolean,
      href: String,
      icon: String
    },
    data() {
      return {
        isUseInDialog: false,
      };
    },
    created() {
      this.isUseInDialog = this.checkDialogContext();
    },
    methods: {
      handleClick(evt) {
        this.$emit('click', evt);
      }
    }
  };
</script>

<style lang="scss" scoped>
.hite-not-link {
  color: var(--input__inner-disabled-color);
  background: var(--input__inner-disabled-bg);
  border: 1px solid var(--input__inner-disabled-border);
  height: 32px;
  line-height: 30px;
  padding: 0 12px;
  border-radius: 4px;
}
</style>
