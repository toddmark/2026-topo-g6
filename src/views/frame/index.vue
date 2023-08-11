<template>
  <el-container style="padding: 0" class="app flex-col">
    <el-header class="app_header" style="padding: 0; height: 60px;">
      <div class="header-main">
        <div class="header_logo">
          <div class="log-div">
            <svg-icon
              icon-class="hite-logo"
              style="width: 57px; height: 26px; vertical-align: middle;"
              class-name="app-logo"
            />
          </div>
          <span>工业网管软件</span>
        </div>
        <div class="header_menu">
          <div
            :class="[{isActive: item.name === currentTopNav}, 'top-nav']"
            v-for="(item, index) in categories"
            @click="setLeftMenu(item, index)"
            :key="index" >
            <span>{{ item.title }}</span>
          </div>
        </div>
      </div>
      <userbar />
    </el-header>
    <el-container style="position: relative; padding: 0; height: calc(100vh - 60px)">
      <el-aside style="padding: 0" :width="lwidth+'px'"  class="left_menu_container">
        <left-menu ref="leftmenu" v-if="currentItems != null && currentItems.length > 0" :items="currentItems"/>
        <div class="hidden-right">
          <div class="hidden-right-inner"></div>
        </div>
      </el-aside>
      <!-- <div class="divider" :style="{left: lwidth+'px'}">
        <div class="switch-div" @click="closeLeft">
          <svg-icon
              :icon-class="switchIcon"
              :key="switchIcon"
              style="width: 10px; height: 120px;"
            />
        </div>
      </div> -->
      <el-main style="padding: 0; border-left: 1px solid #343A45;">
        <el-container style="padding: 0; height: 100%;">
          <el-header style="padding: 0px 0px; background: #14161A; height: auto; border-bottom: 1px solid #343A45;">
            <div class="breadcrumb flex-row">
              <div class="menu-switch" @click="closeLeft">
                <svg-icon
                  :icon-class="showLeft? 'menu-drawer-unfold': 'menu-drawer-pinch'"
                  :key="showLeft? 'menu-drawer-unfold': 'menu-drawer-pinch'"
                  style="width: 16px; height: 16px;"
                />
              </div>
              <breadcrumb class="item"/>
            </div>
            <div>
              <tags-view @changeTopNav="initLeftMenu"/>
            </div>
          </el-header>
          <el-main style="padding: 0; overflow: hidden;">
              <div class="app_main_container">
                <app-main />
              </div>
            </el-main>
        </el-container>
      </el-main>
    </el-container>
    <hite-beeper ref="meta-beeper" :id="'meta-beeper'" :topics="topics" @beep="reloadCache"></hite-beeper>
    <hite-dialog title="提示"
      :visible.sync="accountChangeVisible"
      width="30%"
      destroy-on-close
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      @close="accountChangeVisible=false"
      custom-class="account-change-dialog"
      >
      <p class="text">
        <svg-icon
          icon-class="blue-warn"
          style="width: 24; height: 24; vertical-align: middle;"
          class-name="blue-warn"
        />
        <span class="desc">当前账户信息变动需要登出系统，是否立即执行？</span>
      </p>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="accountChangeVisible=false">稍后执行</hite-button>
        <hite-button type="primary" @click="toLogout">立即登出</hite-button>
      </div>
    </hite-dialog>
  </el-container>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
// @import "@/styles/index.scss";

.app {
  .app_header {
    // width: 100%;
    background: var(--menu-bg);
  }
  .header-main {
    width: calc(100% - 170px);
    display: flex;
  }
  .left_menu_container {
    position: relative;
    width: 240px;
    height: calc(100vh - 60px);
    background: var(--menu-bg);
    overflow: hidden;
    .left_menu_footer {
      position: absolute;
      bottom: 0;
      left: 0;
      height: 40px;
      width: 100%;
      background: rgba(217,217,217,0);
      font-size: 16px;
      color: #FFFFFF;
      line-height: 40px;
      padding-left: 6px;
      border-top: 1px solid #343A45;
    }
    .hidden-right {
      position: absolute;
      height: 100%;
      width: 5px;
      padding-left: 2px;
      padding-right: 2px;
      margin-left: -2px;
      margin-right: -3px;
      top: 0;
      right: 0px;
      background-color: transparent;
      cursor: col-resize;
    }
    .hidden-right-inner {
      height: 100%;
      width: 1px;
      background: #343A45;
    }
  }

  .divider {
    width: 10px;
    height: 100%;
    background: transparent;
    position: absolute;
    .switch-div {
      width: 10px;
      height: 120px;
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      cursor: pointer;
      z-index: 999;
    }
  }

  .breadcrumb {
    margin: 0;
    padding: 0;
    border-bottom: 1px solid #3D4355;
    display: flex;
    align-items: center;
    .menu-switch {
      width: 36px;
      height: 36px;
      line-height: 36px;
      text-align: center;
      border-right: 1px solid #343A45;
      margin-right: 8px;
      cursor: pointer;
    }
  }

  .header_logo {
    display: flex;
    width: 240px;
    height: 60px;
    padding-left: 17px;
    padding-right: 12px;
    .log-div {
      line-height: 60px;
    }

    span {
      width: 144px;
      overflow-wrap: break-word;
      // color: rgba(255, 255, 255, 1);
      color: var(--menu-text);
      font-size: 24px;
      text-align: right;
      white-space: nowrap;
      line-height: 60px;
      margin-left: 8px;
    }
  }

  .header_menu {
    height: 60px;
    display: flex;
    flex: 1;
    // margin-left: 15px;
    // justify-content: space-between;
    // div是for循环位置
    .top-nav {
      height: 100%;
      padding-left: 30px;
      padding-right: 30px;
      min-width: 50px;
      cursor:pointer;
      //cwt22.12.5修改的地方
      &:hover{
        // background: #393F50;
        // color:#FFFFFF;
      }
      // span是字体位置
      span {
        height: 60px;
        overflow-wrap: break-word;
        color: var(--top-nav-color);
        font-size: 16px;
        font-weight: 600;
        text-align: left;
        white-space: nowrap;
        line-height: 60px;
      }
      &.isActive {
        background: var(--menu-bg-active);
        border-bottom: var(--menu-border-active);
        span {
          color: var(--top-nav-active-color);
        }
      }
    }
  }
  .app_main_container {
    height: 100%;
  }
}
::v-deep {
  .account-change-dialog {
    .text {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      margin: 0;
      padding: 32px 0;
      .desc {
        margin-left: 8px;
        font-size: 14px;
        font-weight: 400;
        color: #FFFFFF;
        height: 20px;
        line-height: 20px;
      }
    }
  }
}
</style>
