<template>
  <el-scrollbar wrap-class="scrollbar-wrapper" style="height: 100%">
    <section class="app-main">
        <keep-alive :include="cachedViews">
          <router-view :key="key" />
        </keep-alive>
      </section>
  </el-scrollbar>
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
.app-main {
  // min-height: calc(100vh - 156px);
  height: 100%;
  width: 100%;
  padding: 16px;
  background-color: #14161A;
  position: relative;
}

.fixed-header+.app-main {
  padding-top: 50px;
}

.hasTagsView {
  .app-main {
    min-height: calc(100vh - 156px);
  }

  .fixed-header+.app-main {
    padding-top: 84px;
  }
}
::v-deep .el-scrollbar__view {
  height: 100%;
}
</style>

<style lang="scss">
// fix css style bug in open el-dialog
.el-popup-parent--hidden {
  .fixed-header {
    padding-right: 15px;
  }
}
</style>
