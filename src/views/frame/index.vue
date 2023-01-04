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
        <div class="header_menu flex-row" style="width: calc(100% - 240px)">
          <div class="header_menu_items">
            <div
              v-for="(item, index) in categories"
              @click="setLeftMenu(item, index)"
              :key="index" >
              <span>{{ item.title }}</span>
            </div>
          </div>
        </div>
      </div>
      <userbar />
    </el-header>
    <el-container style="padding: 0; height: calc(100vh - 60px)">
      <el-aside style="padding: 0" :width="lwidth+'px'" class="left_menu_container">
        <left-menu ref="leftmenu" :categories="currentItems"/>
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
              <app-main />
              <!-- <section class="app-main">
                <transition name="fade-transform" mode="out-in">
                  <keep-alive :include="includeViews">
                    <component v-bind:is="menuItem.component"></component>
                  </keep-alive>
                </transition>
              </section> -->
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

