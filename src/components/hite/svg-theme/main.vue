<template>
  <svg class="hite-iconfont">
    <template v-if="typeof icon === 'object'">
      <use v-if="$$theme === 'light'" :xlink:href="icon.light"></use>
      <use v-if="$$theme === 'dark'" :xlink:href="icon.dark"></use>
    </template>
    <template v-else>
      <use :xlink:href="icon"></use>
    </template>
  </svg>
</template>

<script>
export default {
  name: "hite-svg-theme",
  props: {
    icon: String | Object,
  },
  data() {
    return {

    };
  },

  mounted() {

  },

  methods: {},
};
</script>

<style lang="scss" scoped>
</style>
