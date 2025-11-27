<template>
  <el-container style="padding: 0" class="app">
    <template v-if="!isInIframe">
      <el-header class="app_header" style="padding: 0; height: 48px">
        <div class="header-main">
          <div class="header_logo">
            <div class="log-div">
              <img v-if="systemLogo" :style="'width: '+ systemLogoWidth +'px; height: 39px; vertical-align: middle;'" :src="'ops/api/v1/icon/download/' + systemLogo" />
            </div>
            <div class="system-name">{{ systemName }}</div>
          </div>
          <div class="header_menu" ref="headerMenu">
            <div class="top-nav-wrapper">
              <div
                :class="[{ isActive: item.name === currentTopNav }, 'top-nav']"
                v-for="(item, index) in categories"
                @click="setLeftMenu(item, index)"
                :key="index"
              >
                <span>{{ item.title }}</span>
              </div>
            </div>
          </div>
        </div>
        <userbar />
      </el-header>
      <el-container
        style="position: relative; padding: 0; height: calc(100vh - 48px)"
      >
        <el-aside
          v-show="leftMenuSwitch"
          style="padding: 0"
          :width="lwidth + 'px'"
          class="left_menu_container"
        >
          <left-menu
            ref="leftmenu"
            v-if="currentItems != null && currentItems.length > 0"
            :items="currentItems"
          />
          <div class="hidden-right">
            <div class="hidden-right-inner"></div>
          </div>
        </el-aside>
        <el-main class="right_main_section">
          <el-container style="padding: 0; height: 100%">
            <el-header style="padding: 0px 0px; height: auto">
              <div class="breadcrumb-nav">
                <div v-show="leftMenuSwitch" class="menu-switch" @click="closeLeft">
                  <svg-icon
                    :icon-class="
                      showLeft ? 'menu-drawer-pinch' : 'menu-drawer-unfold'
                    "
                    :key="showLeft ? 'menu-drawer-pinch' : 'menu-drawer-unfold'"
                    style="width: 16px; height: 16px"
                    v-if="$$theme === 'dark'"
                  />
                  <svg-icon
                    :icon-class="
                      showLeft
                        ? 'menu-drawer-pinch-dark'
                        : 'menu-drawer-unfold-dark'
                    "
                    :key="
                      showLeft
                        ? 'menu-drawer-pinch-dark'
                        : 'menu-drawer-unfold-dark'
                    "
                    style="width: 16px; height: 16px"
                    v-else
                  />
                </div>
                <div class="breadcrumb-container">
                  <breadcrumb class="item" />
                </div>
              </div>
              <div class="tags-view-wrapper">
                <tags-view @changeTopNav="initLeftMenu" />
              </div>
            </el-header>
            <el-main
              style="
                padding: 0;
                border-top: 1px solid var(--breadcrumb-nav-bg-border-color);
                overflow: hidden;
              "
            >
              <div class="app_main_container">
                <app-main />
              </div>
            </el-main>
          </el-container>
        </el-main>
      </el-container>
    </template>
    <template v-else>
      <el-container style="height: 100%;">
        <el-main
          style="
            padding: 0;
            border-top: 1px solid var(--breadcrumb-nav-bg-border-color);
            overflow: hidden;
          "
        >
          <div class="app_main_container">
            <IframeApp class="iframe-app"/>
          </div>
        </el-main>
      </el-container>
    </template>
    <hite-beeper ref="meta-beeper" :id="'meta-beeper'" :topics="topics" @beep="reloadCache"></hite-beeper>
    <hite-beeper type="websocket" topics="license_invalid" @beep="handleLicenseInvalid"></hite-beeper>
    <hite-beeper type="websocket" topics="department_change" @beep="refreshOrgTree"></hite-beeper>
    <hite-dialog title="提示" :visible.sync="accountChangeVisible" width="400px" custom-class="account-change-dialog" @close="accountChangeVisible = false">
      <p class="text">
        <svg-icon
          icon-class="blue-warn2"
          style="width: 24; height: 24; vertical-align: middle"
          class-name="blue-warn"
        />
        <span class="desc">当前账户信息变动需要登出系统，是否立即执行？</span>
      </p>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="accountChangeVisible = false"
          >稍后执行</hite-button
        >
        <hite-button @click="toLogout">立即登出</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="提示" :visible.sync="tokenExpiredVisible" width="400px" custom-class="account-change-dialog" @close="tokenExpiredVisible = false">
      <p class="text">
        <svg-icon
          icon-class="blue-warn2"
          style="width: 24; height: 24; vertical-align: middle"
          class-name="blue-warn"
        />
        <span class="desc">您的账号已于其它地点登录，请重新连接。</span>
      </p>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="logoutOnTokenExpired">确认</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="提醒"
      class="common-dialog detect-audio-dialog"
      width="30%"
      :visible.sync="detectAudioDialogData.visible"
      @close="closeDetectAudioDialog"
    >
      <div class="dialog-wrapper">
        当前浏览器设置未启用多媒体声音自动播放，影响网管系统声音告警通知能力，若需要网管系统支持声音告警方式，请启用浏览器相关设置。<span
          v-if="ifHasKnowledgeMenu"
          class="link-to-kb"
          @click="toKbPage"
          >点击查看配置详情。</span
        >
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button style="min-width: 72px !important;" @click="closeDetectAudioDialog">我知道了</hite-button>
      </div>
    </hite-dialog>

    <!-- 资源限定角色，不要展示netstorm -->
    <NetStorm v-if="!$isResourceRole()" :alarmInfo="alarmInfo" />

    <ResourceFulled />

    <DiscoverLicenseLimit />
    <BackButton v-if="!$$bubble" />

    <screen-lock />

    <hite-beeper
      topics="storm_alarm_notice"
      @beep="listenStormNotice"
    ></hite-beeper>
    <hite-beeper
      v-if="token"
      :topics="`login_out_${token}`"
      @beep="tokenExpired"
    ></hite-beeper>
    <hite-beeper type="websocket" topics="menu" @beep="refreshMenu"></hite-beeper>
  </el-container>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
// @import "@/styles/index.scss";

.app {
  display: flex;
  flex-direction: column;
  .app_header {
    // width: 100%;
    background: var(--head-menu-bg);
    display: flex;
  }
  .header-main {
    display: flex;
    flex: 1;
    overflow: hidden;
  }
  .left_menu_container {
    position: relative;
    width: 220px;
    height: calc(100vh - 48px);
    background: var(--left-menu-bg);
    overflow: hidden;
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
      background: var(--right-main-section-border-left);
    }
  }

  .right_main_section {
    padding: 0;
    border-left: 1px solid var(--right-main-section-border-left);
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

  .breadcrumb-nav {
    margin: 0;
    padding: 0;
    background: var(--breadcrumb-nav-bg);
    display: flex;
    align-items: center;
    flex-direction: row;

    .menu-switch {
      width: 36px;
      height: 36px;
      line-height: 36px;
      text-align: center;
      border-right: 1px solid var(--breadcrumb-nav-bg-border-color);
      cursor: pointer;
    }

    .breadcrumb-container {
      margin-left: 8px;
    }
  }

  .tags-view-wrapper {
    border-top: 1px solid var(--breadcrumb-nav-bg-border-color);
  }

  .header_logo {
    display: flex;
    width: 320px;
    height: 48px;
    padding-left: 10px;
    padding-right: 12px;
    .log-div {
      line-height: 46px;
    }

    .system-name {
      flex: 1;
      text-align: left;
      overflow: hidden;
      text-overflow: ellipsis;
      overflow-wrap: break-word;
      color: var(--index-logo-text-color);
      font-size: 20px;
      white-space: nowrap;
      line-height: 48px;
      margin-left: 6px;
      font-weight: 600;
    }
  }

  .header_menu {
    flex: 1;
    overflow-y: hidden;
    overflow-x: auto;
    user-select: none;
    &::-webkit-scrollbar {
      display: none;
    }
    .top-nav-wrapper {
      display: flex;
      flex-wrap: nowrap;
      height: 48px;
      width: fit-content;
    }
    // margin-left: 15px;
    // justify-content: space-between;
    // div是for循环位置
    .top-nav {
      height: 100%;
      padding-left: 30px;
      padding-right: 30px;
      cursor: pointer;
      box-shadow: 0 4px 4px 0 rgba(0, 0, 0, 0.1);
      // span是字体位置
      span {
        height: 48px;
        overflow-wrap: break-word;
        color: var(--top-nav-color);
        font-size: 16px;
        font-weight: 600;
        text-align: left;
        white-space: nowrap;
        line-height: 48px;
      }
      &.isActive {
        background: var(--head-menu-bg-active);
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
      padding: 32px 15px;
      .desc {
        margin-left: 8px;
        font-size: 14px;
        font-weight: 400;
        color: var(--basic-font-color);
        height: 20px;
        line-height: 20px;
      }
    }
  }
}
.iframe-app {
  height: 100vh;
}
</style>
<style lang="scss">
.detect-audio-dialog {
  .dialog-wrapper {
    font-size: 14px;
    color: var(--basic-font-color);
    padding: 12px 24px;
    line-height: 22px;
    .link-to-kb {
      color: #39ADFF;
      cursor: pointer;
    }
  }
}
</style>
