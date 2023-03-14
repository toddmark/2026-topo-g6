<template>
  <el-button
    :type="type"
    @click="handleClick"
    v-if="visible"
  >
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
      permission: String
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