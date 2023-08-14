<template>
  <div style="display: contents;" v-if="showLeft">
    <menu-item :icon="item.icon" :item="item" :level="level" :activeName="activeName" v-if="item.children == null || item.children.length == 0"/>
    <el-submenu :index="item.name" v-else>
      <div slot="title">
        <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg" 
          style="transform: translateX(-200px);"
          :style="item.name === activeName? 'filter: drop-shadow(#39ADFF 200px 0)': 'filter: drop-shadow(#262626 200px 0)'" 
          v-if="level === 2 && theme == 'light'" />
        <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg"
          style="transform: translateX(-200px);"
          :style="item.name === activeName? 'filter: drop-shadow(#FFFFFF 200px 0)': 'filter: drop-shadow(#B0B6C8 200px 0)'" 
          v-else-if="level === 2" />
        <span class="menu-text text-title">{{ item.title }}</span>
      </div>
      <left-item v-for="(child, index) in item.children" :index="child.name" :key="index" :item="child" :base-path="resolvePath(item.name)" :level="level + 1"></left-item>
    </el-submenu>
  </div>
  <div style="display: contents;" v-else>
    <menu-item :icon="item.icon" :item="item" :level="level" :activeName="activeName" v-if="(item.children == null || item.children.length == 0) && level === 2"/>
    <el-popover
      placement="right"
      width="200"
      v-else-if="level === 2"
      popper-class="menu-popper"
      :visible-arrow="false"
      :class="['secondPopper', item.children.findIndex(c => c.name === activeName) >= 0? 'activeSecondPopper': '']"
      @show="showPopoverMenu"
      trigger="hover">
      <!-- <ul style="padding: 0px;">
        <li :index="child.name" v-for="(child, index) in item.children" :key="index" @click="toPage(child)">
          <img :src="'ops/api/v1/icon/download/' + child.icon" class="menu-text text-svg" v-if="level === 2 && child.icon" />
          <span class="menu-text text-title">{{ child.title }}</span>
        </li>
      </ul> -->
      <el-submenu :index="item.name">
        <template slot="title"></template>
        <el-menu-item :index="child.name" v-for="(child, index) in item.children" :key="index" @click="toPage(child)">
          <img :src="'ops/api/v1/icon/download/' + child.icon" class="menu-text text-svg" 
            style="transform: translateX(-200px);"
            :style="child.name === activeName? 'filter: drop-shadow(#39ADFF 200px 0)': 'filter: drop-shadow(#262626 200px 0)'" 
            v-if="level === 2 && child.icon && theme == 'light'" />
          <img :src="'ops/api/v1/icon/download/' + child.icon" class="menu-text text-svg"
            style="transform: translateX(-200px);"
            :style="child.name === activeName? 'filter: drop-shadow(#FFFFFF 200px 0)': 'filter: drop-shadow(#B0B6C8 200px 0)'" 
            v-else-if="level === 2 && child.icon" />
          <span class="menu-text text-title">{{ child.title }}</span>
        </el-menu-item>
      </el-submenu>
      <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg" 
        style="transform: translateX(-200px);"
        :style="item.name === activeName? 'filter: drop-shadow(#39ADFF 200px 0)': 'filter: drop-shadow(#262626 200px 0)'" 
        slot="reference"
        v-if="theme == 'light'" />
      <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg"
        style="transform: translateX(-200px);"
        :style="item.name === activeName? 'filter: drop-shadow(#FFFFFF 200px 0)': 'filter: drop-shadow(#B0B6C8 200px 0)'" 
        slot="reference"
        v-else />
    </el-popover>
  </div>
</template>

<script>
import AppLink from './Link';
import MenuItem from './Item';
import path from "path";
import store from '@/store'

export default {
  name: 'LeftItem',
  components: { AppLink, MenuItem },
  props: {
    item: {
      type: Object,
      required: true
    },
    basePath: {
      type: String
    },
    level: {
      type: Number,
      default: 2
    },
    openSubMenu: {
      type: Function
    },
    activeName: {
      type: String
    }
  },
  data() {
    return {
      theme: 'dark'
    };
  },
  mounted() {
    this.theme = window.localStorage.getItem('theme') || 'dark'
    const _this = this
    window.addEventListener("setItemEvent",function(e){
      if(e.key === "theme"){
        _this.theme = e.newValue
      }
    })
  },
  computed:{
    showLeft() {
      return store.getters.showLeftMenu
    }
  },
  methods: {
    resolvePath(routePath) {
      var res = path.resolve(this.basePath, routePath);
      return res;
    },
    toPage(data) {
      this.$toPage({name: data.name})
    },
    showPopoverMenu() {
      this.openSubMenu(this.item.name)
    }
  }
}
</script>
<style lang="scss">
.menu-popper {
  background-color: #22242F;
  box-shadow: 0px 0px 13px 0px rgba(0,0,0,0.5);
  border-radius: 4px 4px 4px 4px;
  border: 1px solid #495778;
  margin-left: 19px !important;

  .el-submenu {
    .el-submenu__title {
      display: none;
    }
    .el-menu {
      .el-menu-item {
        padding: 0 24px !important;
        &.is-active {
          background: rgba(4, 89, 189, 0.3);
          box-shadow: none;
        }
      }
    }
  }
}
.secondPopper {
  padding-left: 20px; 
  height: 56px; 
  line-height: 56px;
}
.activeSecondPopper {
  background: linear-gradient(90deg, rgba(40,117,207,0.3) 0%, rgba(40,117,207,0.5) 100%);
  box-shadow: inset -2px 0px 0px 0px #147BF4;
}
</style>
