<template>
  <div class="app-main-wrapper">
    <section id="app-main" class="app-main">
      <keep-alive>
        <router-view :key="key" />
      </keep-alive>
    </section>
  </div>
</template>

<script>
export default {
  name: "AppMain",
  data() {
    return {
      routerAlive: true,
      myName: "appMain",
    };
  },
  computed: {
    cachedViews() {
      return this.$store.state.tagsView.cachedViews;
    },
    key() {
      return this.$route.path;
    }
  },
  watch: {
  },
  // provide() {
  //   //在父组件中创建属性
  //   return {
  //     routerRefresh: this.routerRefresh
  //   };
  // },
  methods: {
    routerRefresh() {
      this.routerAlive = false;
      this.$nextTick(() => {
        this.routerAlive = true;
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.app-main-wrapper {
  height: 100%;
  .app-main {
    // min-height: calc(100vh - 156px);
    height: 100%;
    width: 100%;
    padding: 0 0px;
    background-color: var(--basic-bg-color);
    position: relative;
  }
}
</style>
