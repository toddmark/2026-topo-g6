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
        <el-menu-item :index="child.name" v-for="(child, index) in item.children" :key="index" @click="toPage(child)">
          <span class="menu-text text-title">{{ child.title }}</span>
        </el-menu-item>
      </el-submenu>
      <span class="complex-icon" slot="reference">
        <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg" 
          style="transform: translateX(-200px);"
          :style="item.name === activeName? 'filter: drop-shadow(#39ADFF 200px 0)': 'filter: drop-shadow(#262626 200px 0)'" 
          v-if="theme == 'light'" />
        <img :src="'ops/api/v1/icon/download/' + item.icon" class="menu-text text-svg"
          style="transform: translateX(-200px);"
          :style="item.name === activeName? 'filter: drop-shadow(#FFFFFF 200px 0)': 'filter: drop-shadow(#B0B6C8 200px 0)'" 
          v-else />
      </span>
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
