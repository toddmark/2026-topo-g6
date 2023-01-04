<template>
  <div id="tags-view-container" class="tags-view-container">
    <div ref="scrollPane" class="tags-view-wrapper" @scroll="handleScroll">
      <draggable v-model="tabList" chosen-class="chosen" force-fallback="true" group="people" animation="1000" @start="onStart" @end="onEnd">
            <transition-group>
                <!-- <el-tag
                  v-for="tag in tabList"
                  :key="tag.name"
                  closable
                  ref="tag"
                  @click="avtiveMenu(tag)"
                  @close="handleClose(tag)"
                  >
                  {{tag.title}}
                </el-tag> -->
                <div
                  v-for="tag in tabList"
                  :key="tag.name"
                  @click="avtiveMenu(tag)"
                  @contextmenu="(e) => popMenus(e, tag)"
                  class="tab-item"
                >
                  <span class="tab-item-title">{{ tag.title }}</span>
                  <div class="tab-item-btns">
                    <span class="tab-item-btn">
                      <i class="icon-item el-icon-view" title="全屏" @click="handleFullscreen(tag)"></i>
                    </span>
                    <span class="tab-item-btn">
                      <i class="icon-item el-icon-refresh" title="刷新" @click="handleReflesh(tag)"></i>
                    </span>
                    <span class="tab-item-btn">
                      <i class="icon-item el-icon-close" title="关闭" @click="handleClose(tag)"></i>
                    </span>
                  </div>
                </div>
            </transition-group>
      </draggable>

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
// import ScrollPane from './ScrollPane'
import path from 'path'
import draggable from 'vuedraggable'

export default {
  components: { draggable },
  data() {
    return {
      visible: false,
      selectedTag: {},
      activeMenu: null
    }
  },
  props: ['menuItem'],
  computed: {
    // visitedViews() {
    //   return this.$store.state.tagsView.visitedViews
    // },
    // routes() {
    //   return this.$store.state.permission.routes
    // },
    tabList: {
      get() {
        return this.$store.state.tagsView.visitedViews
      },
      set(value) {
        this.$store.dispatch('tagsView/replaceView', value)
      }
    }
  },
  watch: {
    // $route() {
    //   this.addTags()
    //   this.moveToCurrentTag()
    // },
    visible(value) {
      if (value) {
        document.body.addEventListener('click', this.closeMenu)
      } else {
        document.body.removeEventListener('click', this.closeMenu)
      }
    }
  },
  mounted() {
    // 鼠标点击其他位置时隐藏菜单
    // document.onclick = function() {
    //   let _menu = document.querySelector('#custom-menu');
    //   // console.log(_menu);
    //   _menu.style.display = 'none';
    // }
  },
  methods: {
    refreshSelectedTag(view) {
      this.$store.dispatch('tagsView/delCachedView', view).then(() => {
        const { fullPath } = view
        this.$nextTick(() => {
          this.$router.replace({
            path: '/redirect' + fullPath
          })
        })
      })
    },
    closeSelectedTag(view) {
      this.$store.dispatch('tagsView/delView', view).then(({ visitedViews }) => {
        // if (this.isActive(view)) {
        //   this.toLastView(visitedViews, view)
        // }
      })
    },
    closeOthersTags() {
      this.$router.push(this.selectedTag)
      this.$store.dispatch('tagsView/delOthersViews', this.selectedTag).then(() => {
        // this.moveToCurrentTag()
      })
    },
    closeAllTags(view) {
      
    },
    closeMenu() {
      this.visible = false
    },
    handleScroll() {
      this.closeMenu()
    },
    avtiveMenu(tag) {
      // this.$store.dispatch('tagsView/changeRouteName', tag.name)
      // this.$router.push({path: tag.path})
      this.$emit('changeMenuItem', tag)
    },
    handleClose(tag) {
      this.$emit('closeMenuItem', tag)
    },
    handleReflesh(tag) {
      this.$emit('refreshMenuItem', tag)
    },
    handleFullscreen(tag) {
      this.$emit('fullscreenMenuItem', tag)
    },
    onStart() {
    },
    onEnd() {
    },
    popMenus(e, item) {
      this.activeMenu = item
      e.preventDefault()
      let scrollTop = document.documentElement.scrollTop || document.body.scrollTop || 0; // 获取垂直滚动条位置
      let scrollLeft = document.documentElement.scrollLeft || document.body.scrollLeft || 0; // 获取水平滚动条位置
      let _menu = document.querySelector('#custom-menu');
      // let _menu = document.querySelector('.righthand-box');
      // console.log(_menu);
      _menu.style.display = 'block';
      _menu.style.left = e.clientX + scrollLeft + 'px';
      _menu.style.top = e.clientY + scrollTop + 'px';
    },
    closeOthers() {
      this.$emit('closeOthers', this.activeMenu)
    }
  }
}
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
