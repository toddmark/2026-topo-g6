<template>
  <div id="tags-view-container" class="tags-view-container" ref="tagsViewContainer">
    <div v-if="tagViewLoading" class="loading"></div>
    <!-- <div class="switch-btn pre-btn" :class="{ inactive: rightDisabled }" v-show="showSwitch" @click="moveRight">
      <i class="switch-icon el-icon-arrow-left"></i>
    </div> -->
    <vuedraggable ref="tagWrapper" class="drag-wrapper" :style="{
      padding: showSwitch ? '2px 4px 2px 0px' : '2px 4px 2px 0px',
      right: showSwitch ? 'unset' : '0',
    }" chosen-class="chosen" force-fallback="true" group="people" animation="1000" :options="{ delay: 50 }"
      draggable=".tab-item-container" @end="handleDrag">
      <!-- tab-item-container 不要设置其他样式，有其他样式在.tab-item中设置 -->
      <div class="tab-item-container" :class="['tab-item-index' + index]" v-for="(tag, index) in visitedViews"
        :key="tag.path" :data-path="tag.path">
        <div class="tab-item" :class="[tag.path === $route.path ? 'active' : '']"
          @contextmenu.prevent="openMenu(tag, $event)">
          <hite-tooltip effect="dark" :content="getTabText(tag)" placement="top">
            <span class="tab-title" @click="changeTopNav(tag)">
              <span class="tab-item-title">{{ getTabText(tag) }}</span>
            </span>
          </hite-tooltip>
          <div class="tab-item-btns">
            <span class="tab-item-btn" v-if="isActive(tag.path) && enableFullscreen(tag)" @click="fullScreen(tag)">
              <i class="icon-item iconfont" title="全屏">&#xe61c;</i>
            </span>
            <span class="tab-item-btn" v-if="isActive(tag.path)" @click="refresh(tag)">
              <i class="icon-item iconfont" title="刷新">&#xe61d;</i>
            </span>
            <span class="tab-item-btn" @click="handleClose(tag, index)"
              v-if="visitedViews.length > 1 || tag.name !== homeMenuName">
              <i class="icon-item iconfont" title="关闭">&#xe62f;</i>
            </span>
          </div>
        </div>
      </div>

      <template  v-for="[path, item] in visitedViewsGroup">
        <div v-if="item && item.length > 1" class="tag-group tab-item-container" :data-path="path">
          <el-dropdown  @command="handleCommand" :show-timeout="0">
            <el-button class="tag-group-btn">
              <span :class="$route.path.includes(path) && 'active'" class="tag-group-title">
                <i class="el-icon-folder"></i>
                {{ item[0].title }}{{ `(${item.length})` }}
                <i class="title-arrow iconfont" title="关闭" @click="handleCloseGroup(path)">&#xe62f;</i>
              </span>
            </el-button>
            <el-dropdown-menu class="tag-group-dropmenu" slot="dropdown">
              <el-dropdown-item :key="view.path" v-for="(view, index) in item" :class="isActive(view.path) && 'active'"
                :command="view">
                <span>{{ view.title }}{{ view.subTitle ? `-${view.subTitle}` : '' }}</span>
                <span class="tab-group-item-btn" v-if="isActive(view.path)" @click.stop="
                  refresh(view, { groupType: path, path: view.path, index, action: 'refresh' })
                  ">
                  <i class="icon-item iconfont" title="刷新">&#xe61d;</i>
                </span>
                <span v-if="!isActive(view.path)" class="tab-group-item-btn" @click.stop="
                  refresh(view, { groupType: path, path: view.path, index, action: 'delete' })
                  ">
                  <i class="icon-item iconfont" title="关闭">&#xe62f;</i>
                </span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </template>
    </vuedraggable>
    <!-- <div class="switch-btn next-btn" :class="{ inactive: leftDisabled }" v-show="showSwitch" @click="moveLeft">
      <i class="switch-icon el-icon-arrow-right"></i>
    </div> -->

    <!-- 右侧更多按钮 -->
    <el-popover v-model="showMoreList" v-if="showSwitch" placement="top-start" width="240"  trigger="manual" :visible-arrow="false">
      <ul class="tag-view-more-btn-list" ref="moreBtnListRef">
        <li v-for="(tag, index) in visitedViews" :class="[tag.path === $route.path ? 'active' : '']" >
          <span :title="getTabText(tag)" class="tab-title"@click="changeTopNav(tag)">
            <i class="iconfont tag-front-icon">&#xe6fd;</i>{{ getTabText(tag) }}
          </span>
          <span style="position: relative; top: -6px;" class="tab-item-btn" @click="handleClose(tag, index)">
            <i class="icon-item iconfont" title="关闭">&#xe62f;</i>
          </span>
        </li>
        <template v-for="[path, item] in visitedViewsGroup">
          <li v-if="item && item.length >1" class="li-group" :data-path="path" @mouseenter="handleMouseOver" @mouseleave="handleMouseOut" >
            <div >
              <div class="tag-group-btn-more">
                <span :class="$route.path.includes(path) && 'active'" class="tab-title" :title="item[0].title">
                  <i style="margin-right: 1px;" class="tag-front-icon el-icon-folder"></i>
                  {{ item[0].title }}{{ `(${item.length})` }}
                </span>
                <i style="position: relative; top: -9px;" class="title-arrow iconfont" title="关闭" @click="handleCloseGroup(path)">&#xe62f;</i>
              </div>
              <div class="tag-group-dropmenu-more" @mouseenter="dropMenuMouseEnter" @mouseleave="dropMenuMouseLeave">
                <div class="tag-group-dropmenu-more-item" :key="view.path" v-for="(view, index) in item"
                  :class="isActive(view.path) && 'active'"
                >
                  <span @click="handleCommand(view)"
                    class="tab-title"
                    :title="view.subTitle ? `${view.title}-${view.subTitle}` : `${view.title}`"
                  >
                    {{ view.title }}{{ view.subTitle ? `-${view.subTitle}` : '' }}
                  </span>
                  <span class="tab-group-more-item-btn" v-if="isActive(view.path)" @click.stop="
                    refresh(view, { groupType: path, path: view.path, index, action: 'refresh' })
                    ">
                    <i class="icon-item iconfont" title="刷新">&#xe61d;</i>
                  </span>
                  <span v-if="!isActive(view.path)" class="tab-group-more-item-btn" @click.stop="
                    refresh(view, { groupType: path, path: view.path, index, action: 'delete', item })
                    ">
                    <i style="position: relative; top: -3px;" class="icon-item iconfont" title="关闭">&#xe62f;</i>
                  </span>
                </div>
              </div>
            </div>
          </li>
        </template>
      </ul>
      <div class="switch-btn more-btn" v-show="showSwitch" @click.stop="showMoreList = !showMoreList" slot="reference">
        <!-- <i class="iconfont switch-icon">&#xe622;</i> -->
        更多
        <i
          class="el-icon--right"
          :class="showMoreList ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"
        >
        </i>
      </div>
    </el-popover>

    <!-- 自定义鼠标右键菜单 -->
    <div v-if="visitedViewsGroup.length + visitedViews.length > 1" :id="'cm' + customMenuId" class="custom-menu">
      <ul>
        <li @click="closeOthers()">关闭其它</li>
      </ul>
    </div>
  </div>
</template>

<script>
import { debounce } from "lodash";
import vuedraggable from "vuedraggable";
import { mapGetters } from "vuex";
import { requestFullScreen } from "@/utils";
import { getString } from "@/utils/index";
import { getTabDomInfo } from "./utils";
import { groupViews } from "@/store/utils/constant";

const hoverTime = 0;

export default {
  components: {
    vuedraggable,
  },
  data() {
    return {
      visible: false,
      selectedTag: {},
      visitedViewsIndex: null,
      routateActiveClass: false,
      num: 0,
      timer: null,
      showSwitch: false,
      leftDisabled: false,
      rightDisabled: true,
      posIndex: 0,
      scrollStep: 100,
      moveStep: 240,
      customMenuId: this.randomName(12),
      tranlateX: 0, // useless
      showMoreList: false,
      morebtnTags: {
        last: null,
        current: null,
        showDrop: false,
      },
    };
  },
  computed: {
    ...mapGetters(["homeMenuName"]),
    visitedViews: {
      get() {
        return this.$store.state.tagsView.visitedViews;
      },
      set(value) {
        this.$store.dispatch("tagsView/replaceView", value);
      },
    },
    visitedViewsGroup: {
      get() {
        return this.$store.state.tagsView.visitedViewsGroup;
      },
    },

    querys() {
      return (tag) => {
        const q = JSON.parse(JSON.stringify(tag.query ? tag.query : {}));
        return {
          ...q,
        };
      };
    },

    tagViewLoading() {
      return this.$store.state.tagsView.tagViewLoading;
    },

  },
  watch: {
    $route(val) {
      if (val.name != "topology") {
        const appMain = document.getElementsByClassName("app-main")[0];
        appMain.style = "";
      } else {
        const appMain = document.getElementsByClassName("app-main")[0];
        this.$nextTick(() => {
          const gridDom =
            document.getElementsByClassName("g6-grid-container")[0];
          if (gridDom) {
            const { width, height } = gridDom.getBoundingClientRect();
            if (width && height) {
              // appMain.style.background = "none";
            } else {
              appMain.style = "";
            }
          }
        });
      }
      this.addViewTags();
      localStorage.setItem("activeIndex", val.matched[0].name);

      if (document.getElementsByClassName("transitionTabs").length == 0) {
        document.getElementById("app").classList.add("transitionTabs");
      } else if (
        document.getElementsByClassName("transitionTabs").length == 1
      ) {
        document.getElementById("app").classList.remove("transitionTabs");
        // document.getElementById("app").classList.add("transitionTabs2");
        document.getElementById("app").classList.add("transitionTabs");
      }
      this.$nextTick(() => {
        this.moveToCorrentPosition(val);
      });
      // this.$nextTick(() => {
      //   setTimeout(() => {
      //     const info = getTabDomInfo();
      //     const dragWrapper = info.dragWrapper;
      //     const containerWidth = info.containerWidth;
      //     const ifScroll = info.ifScroll;
      //     if (false && ifScroll) {
      //       for (let i = 0; i < this.visitedViews.length; i++) {
      //         const ifExistInVisitedViews =
      //           this.visitedViews[i].path === val.path;
      //         if (ifExistInVisitedViews) {
      //           const posEle = document.querySelector(".tab-item-index" + i);
      //           let transform = dragWrapper.style.transform;
      //           transform = transform.substring(11, transform.length - 3);
      //           if (transform.startsWith("-")) {
      //             transform = transform.substring(1);
      //           }
      //           transform = parseInt(transform);
      //           if (
      //             posEle.offsetLeft + posEle.offsetWidth - transform >
      //             containerWidth - 28
      //           ) {
      //             // 激活的tab标签在可见区域右侧被遮挡
      //             this.rightDisabled = false;
      //             this.tranlateX = posEle.offsetLeft + posEle.offsetWidth - (containerWidth - 28);
      //             dragWrapper.style.transform = "translateX(-" + (this.tranlateX) + "px)";
      //             if (i >= this.visitedViews.length - 1) {
      //               this.leftDisabled = true;
      //             }
      //           } else if (transform > posEle.offsetLeft - 28) {
      //             // 激活的tab标签在可见区域左侧被遮挡
      //             this.leftDisabled = false;
      //             const tranlateX = Math.max(0, posEle.offsetLeft - 28);
      //             dragWrapper.style.transform =
      //               "translateX(-" + tranlateX + "px)";
      //             if (i <= 0) {
      //               this.rightDisabled = true;
      //             }
      //             this.tranlateX = tranlateX;
      //           }
      //           break;
      //         }
      //       }

      //       // 首先找到标签页中的分组标签
      //       const groupTags = dragWrapper.getElementsByClassName("tag-group");
      //       if (groupTags.length > 0) {
      //         const findActiveTag = Array.from(groupTags).filter((item) => {
      //           return val.fullPath.includes(item.getAttribute("data-path"));
      //         });
      //         // 当前打开的标签在分组中
      //         if (findActiveTag.length > 0) {
      //           const currentTagDom = findActiveTag[0];
      //           const rect = currentTagDom.getBoundingClientRect();

      //           // 如果当前激活的标签左端点在坐标大于容器右端，说明标签在容器之外，则需要平移
      //           const {
      //             width: containerWidth,
      //             left: containerLeft,
      //             right: containerRight,
      //           } = info.tagsViewContainer.getBoundingClientRect();
      //           const tabItemsTotalWidth = info.tabItemsTotalWidth;
      //           if (rect.left > containerRight || rect.left < containerLeft) {
      //             const dragWrapperWidth =
      //               dragWrapper.getBoundingClientRect().width;
      //             let tranlateX = - currentTagDom.offsetLeft + containerWidth - rect.width - 30;

      //             dragWrapper.style.transform =
      //               "translateX(" + tranlateX + "px)";
      //           }
      //         }
      //       }
      //     }
      //   }, 0);
      // });
    },
    visible(value) {
      if (value) {
        document.body.addEventListener("click", this.closeMenu);
      } else {
        document.body.removeEventListener("click", this.closeMenu);
      }
    },
    "$store.state.tagsView.visitedViews": {
      handler(val) {
        this.$nextTick(() => {
          this.handleVisitedViewChange();
        });
      },
    },
    showMoreList(value) {
      if (value === false) {
        this.hideSecondMenu();
      }
    }
  },
  mounted() {
    this.addViewTags();
    this.initContextMenu();
    const container = this.$refs.tagsViewContainer;
    container.addEventListener("mousewheel", this.tabsRoll);
    if (window.addEventListener) {
      //FF,火狐浏览器会识别该方法
      container.addEventListener("DOMMouseScroll", this.tabsRoll, false);
    } else {
      container.onmousewheel = this.tabsRoll;
    }
    this.addResizeObserver();
  },
  beforeDestroy() {
    window.removeEventListener("click", this.hideCustomMenu);
    document.removeEventListener("click", this.hideMoreMenu);
    const container = this.$refs.tagsViewContainer;
    container.removeEventListener("mousewheel", this.tabsRoll);
    container.onmousewheel = null;
    this.removeResizeObserver();
  },
  methods: {
    handleVisitedViewChange() {
      const info = getTabDomInfo();
      if (info.ifScroll) {
        this.showSwitch = true;
      } else {
        this.showSwitch = false;
        info.dragWrapper.style.transform = "translateX(0px)";
      }
      this.moveTagsWhenClick();
    },
    hanldeTagsViewContainerResize: debounce(function () {
      this.handleVisitedViewChange();
    }, 250),
    addResizeObserver() {
      const dom = this.$refs.tagsViewContainer; // 假设this.$refs.target返回是VueComponent对象
      this.observer = new ResizeObserver(this.hanldeTagsViewContainerResize);
      this.observer.observe(dom, { box: "border-box" });
    },
    removeResizeObserver() {
      this.observer?.disconnect();
      this.observer = null;
    },
    // scrollToLastTag() {
    //   const containerWidth = document.querySelector(
    //     ".tags-view-container"
    //   ).offsetWidth;
    //   const dragWrapper = document.querySelector(".drag-wrapper");
    //   const dragWrapperWidth = dragWrapper.offsetWidth;
    //   const transform = dragWrapperWidth - containerWidth;

    //   dragWrapper.style.transform = "translateX(-" + transform + "px)";
    // },
    tabsRoll(e) {
      if (!this.showSwitch) {
        return;
      }
      let direct = "L";
      var e = e || window.event;
      if (e.wheelDelta) {
        if (e.wheelDelta > 0) {
          //当鼠标滚轮向上滚动时
          direct = "L";
        }
        if (e.wheelDelta < 0) {
          //当鼠标滚轮向下滚动时
          direct = "R";
        }
      } else if (e.detail) {
        if (e.detail < 0) {
          //当鼠标滚轮向上滚动时
          direct = "L";
        }
        if (e.detail > 0) {
          //当鼠标滚轮向下滚动时
          direct = "R";
        }
      }
      const containerWidth = document.querySelector(
        ".tags-view-container"
      ).offsetWidth;
      const dragWrapper = document.querySelector(".drag-wrapper");
      let transform = dragWrapper.style.transform;
      transform = transform.substring(11, transform.length - 3);
      if (transform.startsWith("-")) {
        transform = transform.substring(1);
      }
      transform = parseInt(transform);
      if (direct === "L") {
        const distance =
          dragWrapper.offsetWidth - transform + 45 - (containerWidth - 24);
        if (distance <= 0) {
          // 导航滚动条右侧剩余的宽度小于等于导航占据的宽度空间，则左移按钮失活
          return;
        }
        this.rightDisabled = false;
        if (distance <= this.scrollStep) {
          transform += distance;
          this.leftDisabled = true;
        } else {
          transform += this.scrollStep;
        }
      } else {
        if (transform <= 0) {
          return;
        }
        this.leftDisabled = false;
        if (transform - this.scrollStep > 0) {
          transform -= this.scrollStep;
        } else {
          transform = 0;
          this.rightDisabled = true;
        }
      }
      dragWrapper.style.transform = "translateX(-" + transform + "px)";
    },
    moveLeft() {
      if (this.leftDisabled) {
        return;
      }
      const containerWidth = document.querySelector(
        ".tags-view-container"
      ).offsetWidth;
      const dragWrapper = document.querySelector(".drag-wrapper");
      let transform = dragWrapper.style.transform;
      transform = transform.substring(11, transform.length - 3);
      if (transform.startsWith("-")) {
        transform = transform.substring(1);
      }
      transform = parseInt(transform);
      const distance =
        dragWrapper.offsetWidth - transform - 24 - (containerWidth - 24);
      if (distance <= 0) {
        // 导航滚动条右侧剩余的宽度小于等于导航占据的宽度空间，则左移按钮失活
        return;
      }
      this.rightDisabled = false;
      if (distance <= this.moveStep) {
        transform += distance;
        this.leftDisabled = true;
      } else {
        transform += this.moveStep;
      }
      dragWrapper.style.transform = "translateX(-" + transform + "px)";
      // const containerWidth = document.querySelector('.tags-view-container').offsetWidth
      // this.posIndex++
      // const posEle = document.querySelector('.tab-item-index' + this.posIndex)
      // const dragWrapper = document.querySelector('.drag-wrapper')
      // dragWrapper.style.transform = 'translateX(-' + (posEle.offsetLeft - 28) + 'px)'
      // this.rightDisabled = false
      // if(dragWrapper.offsetWidth - (posEle.offsetLeft - 4) - 48 <= (containerWidth - 48) ) { // 导航滚动条右侧剩余的宽度小于等于导航占据的宽度空间，则左移按钮失活
      //   this.leftDisabled = true
      // } else {
      //   this.leftDisabled = false
      // }
    },
    moveRight() {
      if (this.rightDisabled) {
        return;
      }
      const containerWidth = document.querySelector(
        ".tags-view-container"
      ).offsetWidth;
      const dragWrapper = document.querySelector(".drag-wrapper");
      let transform = dragWrapper.style.transform;
      transform = transform.substring(11, transform.length - 3);
      if (transform.startsWith("-")) {
        transform = transform.substring(1);
      }
      transform = parseInt(transform);
      if (transform <= 0) {
        return;
      }
      this.leftDisabled = false;
      if (transform - this.moveStep > 0) {
        transform -= this.moveStep;
      } else {
        transform = 0;
        this.rightDisabled = true;
      }
      dragWrapper.style.transform = "translateX(-" + transform + "px)";
      // this.posIndex--
      // const posEle = document.querySelector('.tab-item-index'+this.posIndex)
      // const dragWrapper = document.querySelector('.drag-wrapper')
      // dragWrapper.style.transform = 'translateX(-' + (posEle.offsetLeft - 28) + 'px)'
      // this.leftDisabled = false
      // if(this.posIndex <= 0) { // 移到第一个节点，则右移按钮失活
      //   this.rightDisabled = true
      // } else {
      //   this.rightDisabled = false
      // }
    },
    changeTopNav(tag) {
      if (this.$route.fullPath !== tag.fullPath) {
        this.$toPage({
          path: tag.path,
          query: this.querys(tag),
          fullPath: tag.fullPath,
        });
        this.showMoreList = false;
        this.$emit("changeTopNav");
      }
    },
    initContextMenu() {
      // 鼠标点击其他位置时隐藏菜单
      window.addEventListener("click", this.hideCustomMenu);
      window.addEventListener("click", this.hideMoreMenu);
    },
    hideCustomMenu() {
      let _menu = document.querySelector("#cm" + this.customMenuId);
      if (_menu == null) {
        return;
      }
      _menu.style.display = "none";
    },
    hideMoreMenu (){
      this.showMoreList = false;
    },
    isActive(path) {
      return path === this.$route.path;
    },
    enableFullscreen(tag) {
      return (
        tag.meta && tag.meta.parameters && tag.meta.parameters.enableFullscreen
      );
    },
    addViewTags() {
      if (this.$route.query.isNext) {
        const arr = this.visitedViews.filter(
          (x) => x.name === this.$route.name
        );
        if (arr[0]) {
          this.$store.dispatch("tagsView/delView", arr[0]);
        }
      }
      let { name, path } = this.$route;
      let params = {
        ...this.$route,
        title: this.$route.params.tabTitle || this.$route.meta.title,
      };
      params.meta.title = this.$route.params.tabTitle || this.$route.meta.title;
      params.meta.index = this.visitedViewsIndex;

      let flag = false;

      // 本来应该直接控制 enableFullscreen,但是我找不到改写值的地方。所以间接判断吧。轮播组件必须要全屏按钮的
      if (params?.meta?.parameters?.tabs?.length > 0 && params?.meta?.parameters?.carouselInterval) {
        params.meta.parameters.enableFullscreen = true;
      }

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
    refresh(view, options) {
      this.$refreshPage(view, options);
      if (options) {
        const item = options.item;
        if (options.action === 'delete' && item.length === 2) {
          // 这种情况需要关闭 .tag-group-dropmenu-more 这个节点
          const tagGroupDropmenuMore = document.querySelector('.tag-group-dropmenu-more');
          if (tagGroupDropmenuMore) {
            tagGroupDropmenuMore.remove();
          }
        }
      }
    },
    fullScreen() {
      //   this.$emit("fullScreen");
      requestFullScreen(document.querySelector(".app-main"));
    },
    handleClose(tag, index) {
      this.$closePage(tag, () => {
        const length =
          this.$store.state.tagsView.visitedViews &&
            this.$store.state.tagsView.visitedViews.length
            ? this.$store.state.tagsView.visitedViews.length
            : 0;
        if (length > 0) {
          let nextTag = null;

          const ifDeleteCurrentTag = tag.path === this.$route.path;
          if (ifDeleteCurrentTag) {
            const nextSiblingTag =
              this.$store.state.tagsView.visitedViews[index];

            if (nextSiblingTag) {
              nextTag = nextSiblingTag;
            } else {
              const previousSibling =
                this.$store.state.tagsView.visitedViews[index - 1];
              nextTag = previousSibling;
            }
          }

          if (nextTag) {
            this.$toPage({
              path: nextTag.path,
              query: this.querys(nextTag),
              fullPath: nextTag.fullPath,
            });

            setTimeout(() => {
              this.$emit("changeTopNav");
            }, 0);
          }

          // move to last tag in next event loop
          // setTimeout(() => {
          //   this.scrollToLastTag();
          // }, 0);
        } else {
          this.$toPage({ name: this.homeMenuName });
          setTimeout(() => {
            this.$emit("changeTopNav");
          }, 0);
        }

        const group = this.$store.state.tagsView.groupMap;
        Object.entries(group).forEach((item) => {
          if (tag.path.includes(item[0]) && item[1].length === 1) {
            delete group[item[0]];
          }
        });
      });
    },

    handleCloseGroup(key) {
      const length =
        this.$store.state.tagsView.visitedViews &&
          this.$store.state.tagsView.visitedViews.length
          ? this.$store.state.tagsView.visitedViews.length
          : 0;
      if (length > 0) {
        const nextTag = this.$store.state.tagsView.visitedViews.at(-1);

        if (nextTag) {
          this.$toPage({
            path: nextTag.path,
            query: this.querys(nextTag),
            fullPath: nextTag.fullPath,
          });

          setTimeout(() => {
            this.$emit("changeTopNav");
          }, 0);
        }

        // move to last tag in next event loop
        // setTimeout(() => {
        //   this.scrollToLastTag();
        // }, 0);
      } else {
        this.$toPage({ name: this.homeMenuName });
        setTimeout(() => {
          this.$emit("changeTopNav");
        }, 0);
      }

      // 删除分组批量处理缓存
      const group = this.$store.state.tagsView.groupMap;
      group[key].forEach((item) => {
        this.__deleteCache(item);
      });
      this.$store.dispatch("tagsView/removeGroup", key);
    },

    closeOthers() {
      this.$closeOthers();
      // this.$store.dispatch("tagsView/delOthersViews", this.activeMenu)
    },
    openMenu(tag, e) {
      this.activeMenu = tag;
      if (!this.isActive(tag.path)) {
        return;
      }
      // let scrollTop = document.documentElement.scrollTop || document.body.scrollTop || 0; // 获取垂直滚动条位置
      // let scrollLeft = document.documentElement.scrollLeft || document.body.scrollLeft || 0; // 获取水平滚动条位置
      let _menu = document.querySelector("#cm" + this.customMenuId);
      if (_menu == null) {
        return;
      }
      _menu.style.display = "block";
      // _menu.style.left = e.clientX + scrollLeft + 'px';
      // _menu.style.top = e.clientY + scrollTop + 'px';
      _menu.style.left = e.clientX + 10 + "px";
      _menu.style.top = e.clientY + 10 + "px";
      if (e.clientX + 150 > window.innerWidth) {
        _menu.style.left = e.clientX - 75 + "px";
      }
    },
    closeMenu() {
      this.visible = false;
    },
    getTabText({ title, subTitle }) {
      const titleList = [];
      title = getString(title).trim();
      subTitle = getString(subTitle).trim();

      title && titleList.push(title);
      subTitle && titleList.push(subTitle);

      return titleList.join("");
    },
    handleCommand(command) {
      this.changeTopNav(command);
      this.hideSecondMenu();
    },
    isElementInViewport (el) {
      var rect = el.getBoundingClientRect();
      return (
          rect.top >= 0 &&
          rect.left >= 0 &&
          rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) && /* or $(window).height() */
          rect.right <= (window.innerWidth || document.documentElement.clientWidth) /* or $(window).width() */
      );
    },
    moveToCorrentPosition(val) {
      const tagsDom = document.getElementById("tags-view-container");
      const tagsWrapper = tagsDom.getElementsByClassName("drag-wrapper")[0];
      if (tagsWrapper) {
        const tagsList = Array.from(tagsWrapper.children);
        let isInGroupTag = groupViews.some(item => val.path.includes(item));
        const needToMove = tagsList.find(item => {
          // 是否是分组tag
          if (isInGroupTag) {
            //优先找分组tag，找不到再找单页
            if (val.path.includes(item.getAttribute("data-path")) && item.classList.contains("tag-group")) {
              return true;
            }
          }

          if (val.path === item.getAttribute("data-path")) {
            return true;
          }

        })

        // 找到需要移动的节点
        if (needToMove) {
          let readyToGo = !this.isElementInViewport(needToMove);
          const container = document.querySelector('.tags-view-container');
          const dragWrapper = document.querySelector('.drag-wrapper');
          if (readyToGo) {
            // tagsWrapper.insertBefore(needToMove, tagsWrapper.firstChild);
            const moveBox = needToMove.getBoundingClientRect();
            //获得了moveBox 的x位置，发现它超出window.innerWidth，那么需要向左移动到小于window.innerWidth的值，就停止
            if (container && dragWrapper) {
              const containerRect = container.getBoundingClientRect();
              let transform = dragWrapper.style.transform;

              // 解析当前的transform值
              let translateX = 0;
              if (transform) {
                const match = transform.match(/translateX\(([^)]+)\)/);
                if (match) {
                  translateX = parseInt(match[1]) || 0;
                }
              }

              // 如果元素在可视区域右侧被遮挡
              if (moveBox.right > containerRect.right) {
                const distance = moveBox.right - containerRect.right;
                translateX -= distance + 80; // 留10px边距
              } else if (moveBox.left < containerRect.left) {
                // 如果元素在可视区域左侧被遮挡
                const distance = containerRect.left - moveBox.left;
                translateX += distance + 10; // 留10px边距
              }

              // 应用新的transform值
              dragWrapper.style.transform = `translateX(${translateX}px)`;

            }
          }
        }
        this.moveTagsWhenClick();
      }
    },
    handleMouseOver(e) {
      setTimeout(() => {
        const target = e.target;
        this.morebtnTags.last = target;
        this.morebtnTags.currnet = e.target.querySelector('.tag-group-dropmenu-more');
        this.morebtnTags.currnet.style.left = target.getBoundingClientRect().left - 228 + 'px';
        this.morebtnTags.currnet.style.top = target.getBoundingClientRect().top + 'px';
        const body = document.body;
        body.appendChild(this.morebtnTags.currnet);
      }, hoverTime);
    },
    handleMouseOut(e){
      const target = e.target;
      setTimeout(() => {
        if (!this.morebtnTags.showDrop) {
          this.hideSecondMenu();
        }
        this.morebtnTags.showDrop = false;
      }, hoverTime);
    },
    dropMenuMouseEnter(e) {
      this.morebtnTags.showDrop = true;
    },
    dropMenuMouseLeave(e) {
      this.morebtnTags.showDrop = false;
      this.hideSecondMenu();
      // this.showMoreList = false;
    },
    hideSecondMenu() {
      this.morebtnTags.last?.appendChild(this.morebtnTags.currnet);
    },
    handleDrag(event) {
      const {oldIndex, newIndex} = event;
      if (this.showSwitch) {
        const moreBtnList = this.$refs.moreBtnListRef.children;
        // moreBtnList 是一个HTMLCollection 的数据合集，根据 oldIndex 和 newIndex 获取对应的DOM元素,并且交换位置
        if (oldIndex !== newIndex && moreBtnList.length > Math.max(oldIndex, newIndex)) {
          // 将HTMLCollection转换为数组以便操作
          const listArray = Array.from(moreBtnList);
          const movedItem = listArray[oldIndex];
          const parent = movedItem.parentNode;

          if (newIndex > oldIndex) {
            // 向后移动：将元素插入到目标位置之后
            const targetItem = listArray[newIndex];
            parent.insertBefore(movedItem, targetItem.nextSibling);
          } else {
            // 向前移动：将元素插入到目标位置之前
            const targetItem = listArray[newIndex];
            parent.insertBefore(movedItem, targetItem);
          }
        }
      }
    },
    moveTagsWhenClick(){
      const container = document.querySelector('.tags-view-container');
      const containerRect = container.getBoundingClientRect();
      const dragWrapper = document.querySelector('.drag-wrapper');
      let transform = dragWrapper.style.transform;

      // 解析当前的transform值
      let translateX = 0;
      if (transform) {
        const match = transform.match(/translateX\(([^)]+)\)/);
        if (match) {
          translateX = parseInt(match[1]) || 0;
        }
      }
      if (!this.showSwitch) {
        dragWrapper.style.transform = `translateX(${0}px)`;
        return;
      }
      // 每次出发去找到当前active 的 元素，然后判断该元素的边距是否在视窗内，如果有遮挡，则移动标签栏
      const activeTab = document.querySelector(`.tags-view-wrapper .tab-item.active`);
      if (activeTab?.parentElement) {
        const tabItem = activeTab.parentElement;
        const tabItemBox = tabItem.getBoundingClientRect();
        if (tabItemBox.left < containerRect.left) {
          translateX += containerRect.left - tabItemBox.left; // 留50px边距
          dragWrapper.style.transform = `translateX(${translateX}px)`;
          return;
        }
      }

      // 每次移动完都检查 moveBox 的父元素的最后一个子元素如果该子元素在屏幕中，且右边离最右边还有50像素以上距离，那么移动父元素，让最后一个子元素贴到右边
      const lastChild = dragWrapper.lastElementChild;
      if (lastChild) {
        const lastChildRect = lastChild.getBoundingClientRect();

        // 如果最后一个元素在可视区域内，且距离右边还有超过50像素的空间
        if (lastChildRect.right <= containerRect.right &&
            containerRect.right - lastChildRect.right > 50) {
          // 计算需要移动的距离，让最后一个元素贴到右边
          const distanceToRight = containerRect.right - lastChildRect.right;
          translateX += distanceToRight - 70; // 留50px边距
          dragWrapper.style.transform = `translateX(${translateX}px)`;
        }
      }
    }

  },
};
</script>

<style lang="scss" scoped>
.tag-group-title {
  font-weight: 400;
}

.tag-group-btn {
  background: var(--tags-view-btn-bg);
  border: 1px solid var(--tags-view-border-color);
}
</style>

<style lang="scss">
.tags-view-container {
  background: var(--tags-view-bg);
  position: relative;
  display: flex;
  height: 40px;
  overflow: hidden;

  .loading {
    position: absolute;
    left: 0;
    top: 0;
    z-index: 99;
    height: 100%;
    width: 100%;
    background: var(--basic-bg-color);
    opacity: 0.5;
  }

  .switch-btn {
    height: 40px;
    width: 24px;
    background: var(--tags-view-item-bg);
    text-align: center;
    position: absolute;
    z-index: 10;
    cursor: pointer;

    .switch-icon {
      height: 40px;
      line-height: 40px;
      color: var(--tags-view-switch-icon-color);
      font-size: 14px;
      top: 0;
    }

    &.inactive {
      .switch-icon {
        color: var(--tags-view-switch-icon-inactive-color);
      }

      cursor: not-allowed;
    }

    &.pre-btn {
      border-right: 1px solid var(--tags-view-border-color);
      left: 0;
    }

    &.next-btn {
      border-left: 1px solid var(--tags-view-border-color);
      right: 64px;
    }

    &.more-btn {
      width: 64px;
      height: 36px;
      top: 2px;
      color: var(--basic-font-color);
      border: 1px solid var(--tags-view-border-color);
      right: 0;
      border-radius: 4px;
      line-height: 36px;
      font-size: 14px;
    }

  }

  .drag-wrapper {
    flex: 1;
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
    position: absolute;
    left: 0;
    top: 0;
    right: 0;

    .tab-item-container {
      // flex: 1;
      // max-width: 250px;
      // min-width: 150px;
    }

    .tab-item {
      white-space: nowrap;
      opacity: 1;
      background: var(--tags-view-item-bg);
      border: 1px solid var(--tags-view-border-color);
      padding: 0 12px 0 0px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-radius: 4px;
      width:236px;

      .tab-title {
        flex: 1;
        padding-left: 16px;
        padding-right: 6px;
        position: relative;
        cursor: pointer;
        height: 100%;
        color: var(--basic-font-color);

        &:hover {
          color: var(--tags-view-item-active-color);
        }
      }

      .tab-item-title {
        position: absolute;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        left: 16px;
        right: 6px;
        font-size: 14px;
        font-weight: 400;
        color: var(--basic-font-color);
        height: 100%;
        line-height: 34px;
        user-select: none;
      }

      .tab-item-subTitle {
        max-width: 56px;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .tab-item-btns {
        // display: inline-block;
        font-size: 0;
        height: 100%;
      }

      .tab-item-btn {
        display: inline-block;
        cursor: pointer;
        padding-left: 1px;
        padding-right: 1px;
        height: 100%;
        line-height: 34px;

        .icon-item {
          font-size: 12px;
          font-weight: 400;
          color: var(--pagination-color);
          // line-height: 24px;
          vertical-align: middle;
          width: 16px;
          height: 16px;
          padding: 2px;
          border-radius: 50%;

          &:hover {
            background: var(--tags-view-tab-item-btn-icon-item-active-bg);
          }
        }
      }

      &.active {
        background: var(--tags-view-item-active-bg);
        border-color: var(--tags-view-border-color);

        .tab-title {
          color: var(--tags-view-item-active-color);
        }

        .tab-item-title {
          font-weight: 600;
          color: var(--tags-view-item-active-color);
        }

        .tab-item-btn .icon-item {
          color: var(--tags-view-item-active-color);
        }
      }

      &:hover {
        background: var(--tags-view-item-active-bg);
        border-color: var(--tags-view-border-color);

        .tab-title {
          color: var(--tags-view-item-active-color);
        }

        .tab-item-title {
          font-weight: 600;
          color: var(--tags-view-item-active-color);
        }

        .tab-item-btn .icon-item {
          color: var(--tags-view-item-active-color);
        }
      }

      // &:nth-child(n+2) {
      //   margin-left: 4px;
      // }
      &:nth-child(n) {
        margin-left: 4px;
      }
    }

    .tag-group {
      margin-left: 4px;

      &.tab-item-container {
        flex: none;
        max-width: unset;
        min-width: unset;
      }

      .active {
        color: #39ADFF;
      }

      ::v-deep {
        .el-button {
          height: 34px;
        }
      }

      .title-arrow {
        float: right;
        position: relative;
        top: 2px;
        font-size: 16px;
        margin-right: 4px;
      }

      .el-icon-arrow-down {
        position: relative;
        top: 4px;
      }

      &-title {
        width: 230px;
        height: 20px;
        line-height: 20px;
        display: block;
        text-align: left;

        .iconfont {
          font-size: 12px;
        }
      }

      .group-count {
        float: right;

        .el-badge__content.is-fixed {
          z-index: 9;
        }
      }
    }
  }
}

.tag-group-dropmenu {
  overflow: auto;
  max-height: 300px;

  li.el-dropdown-menu__item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    &.active {
      color: #39ADFF;
    }

    .tab-group-item-btn {
      margin-left: 5px;
    }
  }
}
.tag-group-dropmenu-more {
  position: absolute;
  left: 0;
  top: 0;
  width: 240px;
  background: var(--tags-view-item-bg);
  border: 1px solid var(--tags-view-border-color);
  box-shadow: var(--tags-view-custom-menu-box-shadow);
  border-radius: 4px 4px 4px 4px;
  padding: 10px;
  z-index: 9999;
  .tag-group-dropmenu-more-item {
    padding-left: 5px;
    width: 220px;
    height: 30px;
    overflow: hidden;
    cursor: pointer;
    font-size: 14px;
    line-height: 32px;
    &:hover {
      background: var(--tags-view-custom-menu-ul-bg);
    }
    .tab-title {
      display: inline-block;
      width: 80%;
      text-overflow: ellipsis;
      overflow: hidden;
      white-space: nowrap;
      color: var(--basic-font-color);
    }
    .tab-group-more-item-btn {
      float: right;
    }
    .icon-item {
      color: var(--basic-font-color);
    }
  }
}

/* 自定义右键菜单 */
.custom-menu {
  display: none;
  position: fixed;
  z-index: 2001;
  width: 150px;
  // padding-top: 4px;
  // padding-bottom: 4px;
  box-shadow: var(--tags-view-custom-menu-box-shadow);
  border-radius: 4px 4px 4px 4px;
  background-color: var(--tags-view-custom-menu-bg);

  &:hover ul {
    background: var(--tags-view-custom-menu-ul-bg);
  }
}

.custom-menu ul {
  padding-left: 0;
  margin: 0;
}

.custom-menu li {
  height: 36px;
  line-height: 36px;
  font-size: 14px;
  font-weight: 400;
  color: var(--tags-view-custom-menu-ul-li-color);
  text-align: center;
  cursor: pointer;
  list-style-type: none;
}

// .custom-menu li:hover {
//   background: var(--tags-view-custom-menu-ul-bg);
// }
.tag-view-more-btn-list {
  padding: 0;
  margin: 0;
  max-height: 300px;
  overflow: auto;
  li {
    padding-left: 14px;
    padding-bottom: 2px;
    width: 220px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    cursor: pointer;
    position: relative;
    &:hover {
      background: var(--tags-view-custom-menu-ul-bg);
      // .tag-group-dropmenu-more {
      //   display: none;
      // }
    }
    &.li-group {
      height: 30px;
      line-height: 30px;
      overflow: initial;
      text-overflow: initial;
    }
    .tab-title {
      display: inline-block;
      width: 90%;
      text-overflow: ellipsis;
      overflow: hidden;
    }
    .tag-front-icon {
      position: relative;
      top: 2px;
      font-size: 20px;
      margin-right: 4px;
    }
  }
  .tag-group-dropmenu-more {
    display: none;
  }
}

</style>
