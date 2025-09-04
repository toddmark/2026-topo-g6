<template>
  <div>
    <div
      ref="discoverLicenseLimit"
      class="discover-license-global-notify"
      :class="{ 'discover-license-global-notify-show': discoverLicenseLimitDialogCfg.visible }"
    >
      <div ref="discoverLicenseLimitModel" class="discoverLicenseLimitModel"></div>
      <div class="box-container">
        <div class="container" v-el-drag-dialog>
          <div class="el-dialog__header"></div>
          <div class="discover-license-body">
            <div class="body-left">
              <img
                class="fulled-icon"
                src="@static/images/resource/fulled/icon.svg"
                alt=""
              />
            </div>
            <div class="body-right">
              <div class="title">{{ data.title }}</div>
              <div class="advices">
                <div
                  class="advice"
                  v-for="advice in data.advices"
                  :key="advice"
                >
                  {{ advice }}
                </div>
              </div>
              <div class="suggestion">{{ data.suggestion }}</div>
            </div>
          </div>
          <div style="display: flex; justify-content: flex-end;">
            <hite-button type="primary" @click="ignoreSucceedLimit">忽略</hite-button>
            <hite-button type="default" @click="closeDiscoverLicenseLimitDialog">下次提醒</hite-button>
          </div>
        </div>
      </div>
    </div>

    <hite-beeper
      topics="discover_license_limit"
      @beep="querySucceedLimit"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.discover-license-global-notify {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  overflow: hidden;
  margin: 0;
  z-index: 10000;
  display: none;
  &.discover-license-global-notify-show {
    display: block;
  }
  .discoverLicenseLimitModel {
    position: absolute;
    left: 0;
    top: 0;
    width: 100vw;
    height: 100vh;
    background: #000;
    opacity: 0.2;
  }
  .box-container {
    overflow: auto;
    height: 100%;
    position: relative;
  }
  .container {
    position: relative;
    padding: 24px 37px 24px 10px;
    margin: 30vh auto 10px;
    width: 720px;
    height: auto;
    box-shadow: 0px 0px 10px 0px rgba(0, 0, 0, 0.2);
    border-radius: 8px;
    font-size: 16px;
    color: var(--basic-font-color);
    background: var(--basic-bg-color);
    .el-dialog__header {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 24px;
      padding: 12px 20px;
      user-select: none;
    }

    .discover-license-body {
      display: flex;
      .body-left {
        padding-top: 5px;
        .fulled-icon {
          width: 114px;
          height: 102px;
        }
      }
      .body-right {
        flex: 1;
        margin-left: 10px;
        .title {
          font-weight: 600;
          line-height: 24px;
          text-align: left;
          font-style: normal;
          text-transform: none;
        }
        .advices {
          margin-top: 8px;
          background: rgba(20, 137, 244, 0.1);
          border-radius: 4px;
          padding: 8px 10px;
          line-height: 24px;
        }
        .suggestion {
          margin-top: 8px;
          line-height: 24px;
        }
      }
    }

    .close {
      position: absolute;
      top: 6px;
      right: 8px;
      font-size: 18px;
      cursor: pointer;
      color: #c0c4cc;
    }
  }
}
</style>
