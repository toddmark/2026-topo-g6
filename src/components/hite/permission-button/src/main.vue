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
      actionName: {
        type: String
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
      const permissionActions = permissions[this.actionName]
      if(permissionActions) {
        for(let i = 0; i < permissionActions.length; i++) {
          const action = permissionActions[i]
          if(action.permission == this.permission) {
            this.visible = true
            break
          }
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