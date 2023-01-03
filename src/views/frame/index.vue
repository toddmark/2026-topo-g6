<template>
  <el-container style="padding: 0" class="app flex-col">
    <el-header style="padding: 0" height="60px">
      <div class="app_header flex-row">
        <div class="header_logo flex-row">
          <div class="flex-col">
            <svg-icon
              icon-class="hite-logo"
              style="width: 57px; height: 26px"
              class-name="app-logo"
            />
          </div>
          <span>工业网管软件</span>
        </div>
        <!--
                <el-menu class="el-menu-demo" mode="horizontal" @select="handleSelect" background-color="#545c64" text-color="#fff">
                    <el-menu class="header_menu_items">
                    <menu-item v-for="(item, index) in categories" @click="setLeftMenu(item, index)" :key="index">
                        <span>{{ item.title }}</span>
                    </menu-item>
                    </el-menu>
                </el-menu>
   -->
        <!-- .flex-row 可以设置弹性子元素水平显示 -->
        <div class="header_menu flex-row" style="width: calc(100% - 240px)">
          <div class="header_menu_items">
            <div
              v-for="(item, index) in categories"
              @click="setLeftMenu(item, index)"
              :key="index"
            >
              <span>{{ item.title }}</span>
            </div>
          </div>
        </div>

        <!-- setLeftMenu获取左侧栏目 -->
      </div>
      <userbar />
    </el-header>
    <el-container style="padding: 0; height: calc(100vh - 60px)">
      <el-aside style="padding: 0" :width="lwidth+'px'" class="left_menu_container">
        <!-- cwt12.5修改这里是父组件，父组件通过props传到子组件，传过去categories属性，里面存了currentItems执行后的情况 -->
        <left-menu ref="leftmenu" :categories="currentItems" @monitorChange="monitorChange"/>
        <!-- ref="leftmenu" -->
      </el-aside>
      <div class="divider">
        <i :class="[isUnfold?'el-icon-caret-left': 'el-icon-caret-right', 'fold-icon']" @click="closeLeft"></i>
      </div>
      <el-main style="padding: 0">
        <el-container style="padding: 0">
          <el-header style="padding: 0" height="96px">
            <div class="breadcrumb flex-row">
              <breadcrumb class="item" :menuItem="menuItem"/>
            </div>
            <div>
              <tags-view 
                :menuItem="menuItem" 
                @changeMenuItem="changeMenuItem" 
                @closeMenuItem="closeMenuItem" 
                @refreshMenuItem="refreshMenuItem" 
                @fullscreenMenuItem="fullscreenMenuItem"
                @closeOthers="closeOthers"
                />
            </div>
          </el-header>
          <el-main style="padding: 0">
            <div class="app_main_container">
              <!-- <app-main /> -->
              <section class="app-main">
                <transition name="fade-transform" mode="out-in">
                  <!-- <keep-alive :include="cachedViews"> -->
                  <keep-alive :include="includeViews">
                    <!-- <router-view :key="key" /> -->
                    <component v-bind:is="menuItem.component"></component>
                  </keep-alive>
                </transition>
              </section>
            </div>
          </el-main>
        </el-container>
      </el-main>
    </el-container>
  </el-container>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
@import "@/styles/index.scss";

.app-main {
  min-height: calc(100vh - 156px);
  width: 100%;
  background: #fff;
  position: relative;
  overflow: hidden;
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
.divider {
  width: 3px;
  height: 100%;
  background-color: blueviolet;
  text-align: center;
  position: relative;
  font-size: 40px;
  &:hover {
    cursor: col-resize;
  }
  .fold-icon {
    position: absolute;
    left: -30px;
    top: 50%;
    transform: translateY(-50%);
    cursor: pointer;
  }
}
</style>

