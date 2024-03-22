<template>
  <svg class="hite-iconfont">
    <fragment v-if="typeof icon === 'object'">
      <use v-if="$$theme === 'light'" :xlink:href="icon.light"></use>
      <use v-if="$$theme === 'dark'" :xlink:href="icon.dark"></use>
    </fragment>
    <fragment v-else>
      <use :xlink:href="icon"></use>
    </fragment>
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
