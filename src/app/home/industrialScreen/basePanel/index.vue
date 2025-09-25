<template>
  <div class="base-container flex-col" v-loading="isLoading" element-loading-spinner="el-icon-loading" element-loading-background="rgba(0, 0, 0, 0.5)">
    <div class="base-header flex-row">
      <div class="base-header-left flex-row">
        <img class="base-header-bg" src="@static/images/industrialScreen/panel_header_icon.png" alt="bg"/>
        <span class="base-header-title">{{ title }}</span>
      </div>
      <div class="base-header-right flex-row" v-if="tabs.length && showTab">
        <template v-for="(tab,index) in tabs">
          <div class="base-header-tab-activated flex-col" v-show="tab===tabs[currentTabIndex]">
            <div class="base-header-tab-top flex-col">
              <span class="base-header-tab-title">{{ tab }}</span>
              <img class="base-header-tab-bg" src="@static/images/industrialScreen/panel_header_tab_bg.png"
                   alt="tab_bg"/>
            </div>
            <div class="base-header-tab-bottom"></div>
          </div>
          <span class="base-header-tab-inactivated" v-show="tab!==tabs[currentTabIndex]" @click="applyChangeTab(index)">{{ tab }}</span>
        </template>
      </div>
    </div>
    <div class="base-content flex-col">
      <slot/>
    </div>
    <hite-beeper type="timer" :timeout="tabChangeSeconds" @beep="applyChangeTab"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>

.flex-col {
  display: flex;
  flex-direction: column;
}

.flex-row {
  display: flex;
  flex-direction: row;
}

.base-container {
  width: 100%;
  height: 100%;

  .base-header {
    background-image: linear-gradient(
        91deg,
        rgba(19, 184, 255, 0.294) 0,
        rgba(58, 156, 227, 0.252) 19.739176%,
        rgba(58, 156, 227, 0) 100%
    );
    width: 100%;
    height: 40px;
    margin-top: -2px;
    justify-content: space-between;

    .base-header-left {
      width: 177px;
      height: 39px;
      background: url('~static/images/industrialScreen/panel_header_bg.png') 100% no-repeat;
      background-size: 100% 100%;
      margin-top: 1px;

      .base-header-bg {
        width: 20px;
        height: 20px;
        margin: 9px 0 0 8px;
      }

      .base-header-title {
        text-shadow: 0 0 4px rgba(255, 255, 255, 0.25);
        width: 64px;
        height: 24px;
        overflow-wrap: break-word;
        color: rgba(255, 255, 255, 1);
        font-size: 16px;
        font-weight: 600;
        text-align: right;
        white-space: nowrap;
        line-height: 24px;
        margin: 7px 78px 0 7px;
      }
    }

    .base-header-right {
      height: 41px;
      margin-top: -1px;
      justify-content: space-between;

      .base-header-tab-activated {
        width: 64px;
        height: 41px;
        margin-top: -1px;

        .base-header-tab-top {
          background-image: linear-gradient(
              180deg,
              rgba(65, 198, 255, 0) 0,
              rgba(121, 181, 207, 0.32) 100%
          );
          height: 39px;
          width: 64px;
          position: relative;

          .base-header-tab-title {
            text-shadow: 0 0 4px rgba(232, 251, 255, 0.6);
            width: 64px;
            height: 20px;
            overflow-wrap: break-word;
            color: rgba(232, 251, 255, 1);
            font-size: 12px;
            font-weight: normal;
            text-align: center;
            white-space: nowrap;
            line-height: 20px;
            margin: 11px 0 0 0;
          }

          .base-header-tab-bg {
            position: absolute;
            left: -21px;
            top: 15px;
            width: 106px;
            height: 24px;
          }
        }

        .base-header-tab-bottom {
          box-shadow: 0 0 4px 0 rgba(208, 249, 255, 0.4);
          background-color: rgba(120, 215, 255, 1);
          width: 64px;
          height: 2px;
        }
      }

      .base-header-tab-inactivated {
        cursor: pointer;
        width: 64px;
        height: 20px;
        overflow-wrap: break-word;
        color: rgba(188, 210, 231, 0.6);
        font-size: 12px;
        font-weight: normal;
        text-align: center;
        white-space: nowrap;
        line-height: 20px;
        margin: 10px 0 0 0;
      }
    }
  }

  .base-content {
    background-image: linear-gradient(
        91deg,
        rgba(71, 119, 153, 0.1) 0,
        rgba(71, 119, 153, 0) 100%
    );
    height: 255px;
    width: 100%;
  }
}

</style>
