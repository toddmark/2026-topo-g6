<template>
  <div class="app-breadcrumb">
      <div style="display: contents;" v-for="(crumb, index) in navs" :key="crumb">
        <span class="bread_split" v-if="index != 0">/</span>
        <span :class="[{'last-title': (index === navs.length -1)}, 'bread_title']">{{ crumb }}</span>
      </div>
    </div>
</template>

<script>
import pathToRegexp from 'path-to-regexp'

export default {
  data() {
    return {
      // crumbs: [{ meta: { title: "首页" } , path: "pandect"}, { meta: { title: "仪表板" } , path: "dashboard"}]
      navs: []
    }
  },
  watch: {
    $route() {
      // if you go to the redirect page, do not update the breadcrumbs
      // if (route.path.startsWith('/redirect/')) {
      //   return
      // }
      this.getBreadcrumb()
    },
  },
  created() {
    this.getBreadcrumb()
  },
  // computed: {
  //   crumbs () {
  //     console.log('computed crumbs:', this.$store.getters.navs);
  //     return this.$store.getters.navs
  //   }
  // },
  methods: {
    getBreadcrumb() {
      // only show routes with meta.title
      // let matched = this.$route.matched.filter(item => item.meta && item.meta.title)
      // const first = matched[0]

      // if (!this.isDashboard(first)) {
      //   matched = [{ path: '/dashboard', meta: { title: '总览' } }].concat(matched)
      // }

      // this.levelList = matched.filter(item => item.meta && item.meta.title && item.meta.breadcrumb !== false)

      // this.levelList = [{ meta: { title: "首页" } }, { meta: { title: "仪表板" } }];
      if(this.$route.meta && this.$route.meta.navs && this.$route.meta.navs.length > 0) {
        this.navs = this.$route.meta.navs
      }
    },
    isDashboard(route) {
      const name = route && route.name
      if (!name) {
        return false
      }
      return name.trim().toLocaleLowerCase() === 'Dashboard'.toLocaleLowerCase()
    },
    pathCompile(path) {
      const { params } = this.$route
      var toPath = pathToRegexp.compile(path)
      return toPath(params)
    },
    handleLink(item) {
      const { redirect, path } = item
      if (redirect) {
        this.$router.push(redirect)
        return
      }
      this.$router.push(this.pathCompile(path))
    }
  }
}
</script>

<style lang="scss" scoped>
.app-breadcrumb {
  height: 36px;
  overflow-wrap: break-word;
  font-size: 0;
  text-align: left;
  white-space: nowrap;
  line-height: 36px;
  .bread_title {
    color: var(--bread_title-color);
    font-size: 14px;
    height: 22px;
    line-height: 36px;
    font-weight: 400;
    &.last-title {
      font-weight: 600;
    }
  }
  .bread_split {
    color: var(--bread_title-color);
    font-size: 14px;
    height: 22px;
    line-height: 36px;
    margin: 0 7px;
  }
}

</style>
