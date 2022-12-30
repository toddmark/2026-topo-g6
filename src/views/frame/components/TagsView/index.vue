<template>
  <div id="tags-view-container" class="tags-view-container">
    <div ref="scrollPane" class="tags-view-wrapper" @scroll="handleScroll">
      <!-- <template v-for="tag in visitedViews">
        <div :key="tag.path" style="display:inline-block;">
          <router-link ref="tag" :to="{ path: tag.path, query: tag.query, fullPath: tag.fullPath }" tag="span"
            @click.middle.native="!isAffix(tag) ? closeSelectedTag(tag) : ''"
            @contextmenu.prevent.native="openMenu(tag, $event)">
            <div class="tags-view-item">
              <span>{{ tag.title }}</span>
            </div>
            <span v-if="!isAffix(tag)" class="el-icon-close" @click.prevent.stop="closeSelectedTag(tag)" />
          </router-link>
        </div>
      </template> -->
      <draggable v-model="tabList" chosen-class="chosen" force-fallback="true" group="people" animation="1000" @start="onStart" @end="onEnd">
            <transition-group>
                <el-tag
                  v-for="tag in tabList"
                  :key="tag.name"
                  closable
                  ref="tag"
                  @click="avtiveMenu(tag)"
                  @close="handleClose(tag)"
                  >
                  {{tag.title}}
                </el-tag>
            </transition-group>
      </draggable>

    </div>
    <!-- <ul v-show="visible" :style="{left:left+'px',top:top+'px'}" class="contextmenu">
      <li @click="refreshSelectedTag(selectedTag)">Refresh</li>
      <li v-if="!isAffix(selectedTag)" @click="closeSelectedTag(selectedTag)">Close</li>
      <li @click="closeOthersTags">Close Others</li>
      <li @click="closeAllTags(selectedTag)">Close All</li>
    </ul> -->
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
      selectedTag: {}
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
    onStart() {
    },
    onEnd() {
    }
  }
}
</script>

<style lang="scss">
.tags-view-container {
  background-color: rgba(5, 24, 52, 1);
  // position: absolute;
  // left: 240px;
  // top: 108px;
  height: 48px;
  // width: calc(100% - 240px);

  .tags-view-wrapper {
    width: calc(100% - 240px);
    .tags-view-item {
      margin-left: 10px;
      background-image: linear-gradient(180deg,
          rgba(53, 195, 255, 0.2) 0,
          rgba(24, 144, 255, 0.2) 100%);
      border-radius: 2px;
      border: 1px solid rgba(84, 149, 210, 1);
      min-width: 80px;
      text-align: center;

      span {
        height: 24px;
        overflow-wrap: break-word;
        color: rgba(255, 255, 255, 1);
      }
    }
  }
}
</style>
