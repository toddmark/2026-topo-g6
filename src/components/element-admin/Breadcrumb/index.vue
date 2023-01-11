<template>
  <div class="app-breadcrumb" separator="/">
      <template v-for="(crumb, index) in navs">
        <span class="bread_title" :key="crumb" v-if="index != 0">&gt;</span>
        <span class="bread_title">{{ crumb }}</span>
      </template>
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

.bread_title {
  width: 88px;
  height: 22px;
  overflow-wrap: break-word;
  color: rgba(255, 255, 255, 1);
  font-size: 14px;
  font-family: PingFang SC-Regular;
  text-align: left;
  white-space: nowrap;
  line-height: 40px;
}
</style>
