<template>
  <div id="tags-view-container" class="tags-view-container">
    <div ref="scrollPane" class="tags-view-wrapper">
      <vuedraggable class="drag-wrapper" v-model="visitedViews" chosen-class="chosen" force-fallback="true" group="people" animation="1000">
        <div class="tab-item" :class="tag.path === $route.path?'active':''" v-for="(tag, index) in visitedViews" :key="tag.fullPath" @contextmenu.prevent="openMenu(tag, $event)">
            <router-link class="tab-title" :to="{ path: tag.path, query: querys(tag), fullPath: tag.fullPath }" tag="span">
              <span class="tab-item-title">{{ tag.title }}</span>                      
            </router-link>
            <div class="tab-item-btns">
              <span class="tab-item-btn" v-if="isActive(tag.path)" @click="fullScreen(tag)">
                <!-- <i class="icon-item el-icon-view" title="全屏" @click="fullScreen(tag)"></i> -->
                <svg-icon class="icon-item fullscreen" icon-class="fullscreen" title="全屏"/>
              </span>
              <span class="tab-item-btn" v-if="isActive(tag.path)" @click="refresh(tag)">
                <!-- <i class="icon-item el-icon-refresh" title="刷新" @click="refresh(tag)"></i> -->
                <svg-icon class="icon-item white-refresh" icon-class="white-refresh" title="刷新"/>
              </span>
              <span class="tab-item-btn" @click="handleClose(tag)">
                <!-- <i class="icon-item el-icon-close" title="关闭" @click="handleClose(tag)"></i> -->
                <svg-icon class="icon-item white-close" icon-class="white-close" title="关闭" @click="handleClose(tag)"/>
              </span>
            </div>
        </div>
      </vuedraggable>
    </div>
    <!-- 自定义鼠标右键菜单 -->
    <div id="custom-menu">
        <ul>
            <li @click="closeOthers()">关闭其它</li>
        </ul>
    </div>
  </div>
  </template>
  
  <script>
  import vuedraggable from "vuedraggable";
  import { requestFullScreen } from "@/utils"
  
  const homePageMenu = {
    name: 'pandect',
    component: () => import('@/app/home/index.vue'),
    title: '首页',
    alwaysShow: true,
    meta: { title: '首页', noCache: false, url: 'home/index.vue', navs: ['首页'] },
    children: []
    }

  export default {
      components: {
          vuedraggable
      },
      data() {
          return {
              visible: false,
              top: 0,
              left: 0,
              selectedTag: {},
              visitedViewsIndex: null,
              routateActiveClass: false,
              num: 0,
              timer: null,
          };
      },
      computed: {
          visitedViews: {
            get() {
                return this.$store.state.tagsView.visitedViews;
            },
            set(value) {
                this.$store.dispatch('tagsView/replaceView', value)
            }
          },
          routes() {
              return this.$store.state.permission.routes;
          },
          querys() {
              return (tag) => {
                  const q = JSON.parse(JSON.stringify(tag.query?tag.query: {}));
                  return {
                      ...q,
                      _refresh: "false"
                  };
              };
          },
      },
      watch: {
          $route(val) {
              this.addViewTags();
              localStorage.setItem("activeIndex", val.matched[0].name);
  
              if (document.getElementsByClassName("transitionTabs").length == 0) {
                  document.getElementById("app").classList.add("transitionTabs");
              } else if (document.getElementsByClassName("transitionTabs").length == 1) {
                  document.getElementById("app").classList.remove("transitionTabs");
                  // document.getElementById("app").classList.add("transitionTabs2");
                  document.getElementById("app").classList.add("transitionTabs");
              }
          },
          visible(value) {
              if (value) {
                  document.body.addEventListener("click", this.closeMenu);
              } else {
                  document.body.removeEventListener("click", this.closeMenu);
              }
          },
      },
      mounted() {
        this.addViewTags();
        this.initContextMenu()
    },
    beforeDestroy() {
      window.removeEventListener('click', this.hideCustomMenu)
    },
    methods: {
        initContextMenu() {
              // 鼠标点击其他位置时隐藏菜单
              window.addEventListener('click', this.hideCustomMenu)
          },
          hideCustomMenu() {
            let _menu = document.querySelector('#custom-menu');
            _menu.style.display = 'none';
          },
          isActive(path) {
              return path === this.$route.path;
          },
          addViewTags() {
              if (this.$route.query.isNext) {
                  const arr = this.visitedViews.filter(x => x.name === this.$route.name)
                  if (arr[0]) {
                      this.$store.dispatch("tagsView/delView", arr[0])
                  }
              }
              let {
                  name,
                  path
              } = this.$route;
              let params = {
                  ...this.$route,
                  title: this.$route.params.tabTitle || this.$route.meta.title,
                  meta: {
                      title: this.$route.params.tabTitle || this.$route.meta.title,
                      index: this.visitedViewsIndex,
                  },
              };
              let flag = false;
              this.$store.state.tagsView.visitedViews.forEach((x) => {
                  if (x.path === path) {
                      flag = true;
                  }
              });
              if (name && !flag) {
                  this.$store.dispatch("tagsView/addView", params);
                  this.visitedViewsIndex = null;
                  // localStorage.removeItem("visitedViewsIndex");
              }
              return false;
          },
          refresh(view) {
            //   this.$emit("refresh");
            this.$refreshPage()
          },
          fullScreen() {
            //   this.$emit("fullScreen");
            requestFullScreen(document.querySelector('.app-main'))
          },
          handleClose(tag) {
            // this.$emit('close', tag)
            this.$closePage(tag, () => {
                const pathName = this.$store.state.tagsView.visitedViews && this.$store.state.tagsView.visitedViews.length > 0 ? this.$store.state.tagsView.visitedViews[0].name : homePageMenu.name
                this.$toPage({name: pathName})
            })
          },
          openMenu(tag, e) {
            this.activeMenu = tag
            // let scrollTop = document.documentElement.scrollTop || document.body.scrollTop || 0; // 获取垂直滚动条位置
            // let scrollLeft = document.documentElement.scrollLeft || document.body.scrollLeft || 0; // 获取水平滚动条位置
            let _menu = document.querySelector('#custom-menu');
            _menu.style.display = 'block';
            // _menu.style.left = e.clientX + scrollLeft + 'px';
            // _menu.style.top = e.clientY + scrollTop + 'px';
            _menu.style.left = e.clientX + 10 + 'px';
            _menu.style.top = e.clientY + 10 + 'px';
          },
          closeMenu() {
              this.visible = false;
          },
          closeOthers() {
            this.$store.dispatch('tagsView/delOthersViews', this.activeMenu).then(res => {
                this.$toPage({name: this.activeMenu.name})
            })
          }
      },
  };
  </script>
  
<style lang="scss">
.tags-view-container {
  // background-color: rgba(5, 24, 52, 1);

  .tags-view-wrapper {
    // width: calc(100% - 240px);
    width: 100%;
    overflow: auto;
    .drag-wrapper {
      display: flex;
      .tab-item {
        white-space: nowrap;
        opacity: 1;
        background: rgba(70,77,90,0.6);
        border: 1px solid #21262E;
        border-bottom: 0 none;
        padding: 0 12px 0 0px;
        display: flex;
        align-items: center;
        justify-content: center;
        &.active {
          background: #464D5A;
        }
        &:hover {
          background: #464D5A;
        }
      }
      .tab-item:nth-child(n + 1) {
        border-left: 0 none;
      }
      .tab-item:first-child {
        border-top-left-radius: 4px;
      }
      .tab-item:last-child {
        border-top-right-radius: 4px;
      }
      .tab-title {
        display: inline-block; 
        padding-left: 16px; 
        padding-right: 4px;
        cursor: pointer;
      }
      .tab-item-title {
        display: inline-block;
        font-size: 14px;
        font-weight: 400;
        color: #FFFFFF;
        line-height: 38px;
        height: 38px;
      }
      .tab-item-btns {
        // display: inline-block;
        font-size: 0;
      }
      .tab-item-btn {
        display: inline-block;
        cursor: pointer;
        padding-left: 4px;
        padding-right: 4px;
        line-height: 38px;
        height: 38px;
        .icon-item {
          font-size: 14px;
          font-weight: 400;
          color: #FFFFFF;
          line-height: 24px;
          vertical-align: middle;
        }
      }
    }
  }
}
/* 自定义右键菜单 */
#custom-menu {
    display: none;
    position: fixed;
    z-index: 999;
    width: 150px;
    border: 1px solid #ccc;
    background-color: antiquewhite;
}
#custom-menu ul {
    padding-left: 0;
    margin: 6px 0;
}
#custom-menu li {
    height: 30px;
    line-height: 30px;
    color: #21232E;
    font-size: 12px;
    text-align: center;
    cursor: default;
    list-style-type: none;
    // border-bottom: 1px dashed #cecece;
}
#custom-menu li:hover {
    background-color: #cccccc;
}
</style>
