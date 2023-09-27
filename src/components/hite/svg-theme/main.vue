<template>
  <svg class="hite-iconfont">
    <fragment v-if="typeof icon === 'object'">
      <use v-if="theme === 'light'" :xlink:href="icon.light"></use>
      <use v-if="theme === 'dark'" :xlink:href="icon.dark"></use>
    </fragment>
    <fragment v-else>
      <use v-if="theme === 'light'" :xlink:href="icon"></use>
      <use v-if="theme === 'dark'" :xlink:href="`${icon}1`"></use>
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
    return { theme: "dark" };
  },

  mounted() {
    this.theme = window.localStorage.getItem("theme")|| "dark";
    window.addEventListener("setItemEvent", (e) => {
      if (e.key === "theme") {
        this.theme = e.newValue;
      }
    });
  },

  methods: {},
};
</script>

<style lang="scss" scoped>
</style>
