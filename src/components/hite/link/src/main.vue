<template>
  <el-link
    :type="type"
    :underline="underline"
    :disabled="disabled"
    :href="href"
    :icon="icon"
    @click="handleClick"
  >
    <template v-slot:icon>
      <slot name="icon"></slot>
    </template>
    <template v-slot:default>
      <slot></slot>
    </template>
  </el-link>
</template>

<script>
  export default {
    name: 'HiteLink',
    props: {
      type: {
        type: String,
        default: 'default'
      },
      underline: {
        type: Boolean,
        default: true
      },
      disabled: Boolean,
      href: String,
      icon: String
    },
    methods: {
      handleClick(evt) {
        this.$emit('click', evt);
      }
    }
  };
</script>