<template>
  <el-button
    :type="type"
    :disabled="disabled"
    @click="handleClick"
    v-if="visible"
  >
    <span v-if="!icon && label">{{label}}</span>
    <svg-icon v-else-if="icon && !icon.startsWith('el-')" :icon-class="icon" style="width: 16px; height: 16px" :style="{opacity: disabled? '0.6': '1'}"/>
    <i v-else-if="icon" :class="icon" style="width: 16px; height: 16px"/>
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
    },
    data() {
      return {
        visible: false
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
        this.$emit('click', evt);
      },
    }
  };
</script>