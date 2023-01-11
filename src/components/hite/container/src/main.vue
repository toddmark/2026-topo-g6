<template>
  <el-container :direction="isVertical">
    <slot></slot>
  </el-container>
</template>
<script>
  export default {
    name: 'HiteContainer',
    props: {
      direction: String
    },
    computed: {
      isVertical() {
        if (this.direction === 'vertical') {
          return 'vertical';
        } else if (this.direction === 'horizontal') {
          return 'horizontal';
        }
        return this.$slots && this.$slots.default
          ? (this.$slots.default.some(vnode => {
            const tag = vnode.componentOptions && vnode.componentOptions.tag;
            return tag === 'hite-header' || tag === 'hite-footer';
          })? 'vertical': 'horizontal')
          : 'horizontal';
      }
    }
  }
  </script>