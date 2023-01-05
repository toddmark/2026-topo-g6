<template>
  <div id="tags-view-container" class="tags-view-container">
    <div ref="scrollPane" class="tags-view-wrapper">
          <vuedraggable class="wrapper" v-model="visitedViews" chosen-class="chosen" force-fallback="true" group="people" animation="1000">
              <!-- <transition-group> -->
              <router-link v-for="(tag, index) in visitedViews" style="display: inline-block;" :to="{ path: tag.path, query: querys(tag), fullPath: tag.fullPath }" 
                  :key="tag.fullPath" tag="span" @contextmenu.prevent.native="openMenu(tag, $event)">
                  <div class="tab-item" style="display:flex;justify-content: center;align-items: center;">
                      <span class="tab-item-title">{{ tag.title }}</span>                      
                      <div class="tab-item-btns">
                        <span class="tab-item-btn" v-if="isActive(tag.path)">
                          <i class="icon-item el-icon-view" title="全屏" @click="fullScreen(tag)"></i>
                        </span>
                        <span class="tab-item-btn" v-if="isActive(tag.path)">
                          <i class="icon-item el-icon-refresh" title="刷新" @click="refresh(tag)"></i>
                        </span>
                        <span class="tab-item-btn">
                          <i class="icon-item el-icon-close" title="关闭" @click="handleClose(tag)"></i>
                        </span>
                      </div>
                  </div>
              </router-link>
              <!-- </transition-group> -->
          </vuedraggable>
    </div>
      <ul v-if="visible" :style="{ left: left + 'px', top: top + 'px' }" class="contextmenu">
          <li @click="closeOthers(selectedTag)">关闭其他</li>
      </ul>
  </div>
  </template>
  
  <script>
  import vuedraggable from "vuedraggable";
  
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
          visitedViews() {
              return this.$store.state.tagsView.visitedViews;
          },
          routes() {
              return this.$store.state.permission.routes;
          },
          querys() {
              return (tag) => {
                  const q = JSON.parse(JSON.stringify(tag.query));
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
      },
      methods: {
          isActive(path) {
              return path === this.$route.path;
          },
          addViewTags() {
              if (this.$route.query.isNext) {
                  console.log(this.visitedViews, 'visitedViews')
                  const arr = this.visitedViews.filter(x => x.name === this.$route.name)
                  if (arr[0]) {
                      this.$store.dispatch("delView", arr[0])
                  }
              }
              let {
                  name,
                  fullPath
              } = this.$route;
              let params = {
                  ...this.$route,
                  meta: {
                      title: this.$route.params.tabTitle || this.$route.meta.title,
                      index: this.visitedViewsIndex,
                  },
              };
              let flag = false;
              this.$store.state.tagsView.visitedViews.map((x) => {
                  if (x.fullPath === fullPath) {
                      flag = true;
                  }
              });
              if (name && !flag) {
                  this.$store.dispatch("addView", params);
                  this.visitedViewsIndex = null;
                  // localStorage.removeItem("visitedViewsIndex");
              }
              return false;
          },
          refresh(view) {
              this.$emit("refresh");
          },
          fullScreen() {
              this.$emit("fullScreen");
          },
          handleClose(tag) {
            this.$emit('close', tag)
          },
          openMenu(tag, e) {
              const left = e.clientX + 5; // 15: margin right
              this.left = left;
              this.top = e.clientY;
  
              this.visible = true;
              this.selectedTag = tag;
          },
          closeMenu() {
              this.visible = false;
          },
          closeOthers() {
            this.$emit('closeOthers', this.activeMenu)
          }
      },
  };
  </script>
  
<style lang="scss">
.tags-view-container {
  background-color: rgba(5, 24, 52, 1);
  height: 48px;

  .tags-view-wrapper {
    // width: calc(100% - 240px);
    padding-left: 24px;
    display: flex;
    .tab-item {
      display: inline-block;
      border-radius: 2px 2px 2px 2px;
      border: 1px solid #5495D2;
      padding: 0;
      margin-right: 10px;
    }
    .tab-item-title {
      display: inline-block;
      cursor: pointer;
      font-size: 14px;
      font-weight: 400;
      color: #FFFFFF;
      line-height: 30px;
      padding-left: 10px;
      padding-right: 0px;
      margin-right: 4px;
    }
    .tab-item-btns {
      display: inline-block;
      font-size: 0;
    }
    .tab-item-btn {
      display: inline-block;
      cursor: pointer;
      padding-left: 3px;
      padding-right: 3px;
      margin-right: 2px;
      .icon-item {
        font-size: 14px;
        font-weight: 400;
        color: #FFFFFF;
        line-height: 24px;
  
      }
    }
  }
}
/* 自定义右键菜单 */
#custom-menu {
    display: none;
    position: absolute;
    z-index: 999;
    width: 150px;
    border: 1px solid #ccc;
    background-color: antiquewhite;
}
#mecustom-menunu ul {
    margin: 5px 0;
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
