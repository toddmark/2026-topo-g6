<template>
  <el-button
    :type="type"
    :disabled="disabled"
    @click="handleClick"
    v-if="visible"
  >
    <span v-if="!icon && label">{{label}}</span>
    <svg-icon v-else-if="icon && !icon.startsWith('el-') && !icon.startsWith('&\#x')" :title="label" :icon-class="icon" style="width: 16px; height: 16px" :style="{opacity: disabled? '0.6': '1'}"/>
    <i v-else-if="icon && icon.startsWith('el-')" :title="label" :class="icon" class="el-icon" style="width: 16px; height: 16px; font-size: 16px;" :style="{opacity: disabled? '0.6': '1'}"/>
    <i v-else-if="icon && icon.startsWith('&\#x')" :title="label" class="iconfont" style="width: 16px; height: 16px; font-size: 16px;" v-html="icon" :style="{opacity: disabled? '0.6': '1'}"/>
    <slot></slot>
  </el-button>
</template>

<script>
  export default {
    name: 'HitePermissionButton',
    props: {
      type: {
        type: String,
        default: 'default'
      },
      icon: {
        type: String,
        default: ''
      },
      disabled: Boolean,
      permission: String,
      label: {
        type: String,
        default: ''
      },
      timeout: {
        type: Number,
        default: 1000
      },
    },
    data() {
      return {
        visible: false,
        timer: null,
      }
    },
    created() {
      if(!this.permission) {
        return
      }
      const permissions = this.$store.getters.permissions
      if(permissions) {
        if(permissions.includes(this.permission)) {
          this.visible = true
        }
      }
    },
    methods: {
      handleClick(evt) {
        if (this.timer) clearTimeout(this.timer);
        // 如果已经执行过，不再执行
        const callNow = !this.timer;
        this.timer = setTimeout(() => {
          this.timer = null;
        }, this.timeout)
        if (callNow) {
          this.$emit('click', evt)
        }
      }
    }
  };
</script>