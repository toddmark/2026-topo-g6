<template>
  <div class="dashboardMeta-container">
    <div class="dashboardMeta-main" :id="'dm'+ dashboardMetaId">
      <grid-layout
        :layout="widgets"
        :col-num="24"
        :row-height="rowHeight"
        :is-draggable="false"
        :is-resizable="false"
        :is-mirrored="false"
        :vertical-compact="true"
        :margin="[10, 10]"
        :use-css-transforms="true"
        v-if="widgets && widgets.length > 0"
      >
        <grid-item v-for="item in widgets"
          :x="item.x"
          :y="item.y"
          :w="item.w"
          :h="item.h"
          :i="item.i"
          :key="item.i">
          <div :class="['widget-item', {'item-header-hide': item.showLabel === '0'}]">
            <div class="widget-item-header">
              <div class="title">{{ item.label }}</div>
              <div class="btn-action">
                <span
                  class="btn-action-btn"
                  @click="refreshWidget(item)"
                >
                  <svg-icon
                    class="icon-item refresh"
                    icon-class="refresh"
                    title="刷新"
                  />
                </span>
              </div>
            </div>
            <div class="widget-item-body">
              <component :is="item.name + '-chart'" :key="item.i" :ref="item.i" :settingData="item.config" :params="params" v-if="item.config.hasSetting"/>
              <p class="no-setting" v-else>请配置面板</p>
            </div>
          </div>
        </grid-item>
      </grid-layout>
      <p class="no-config" v-else>
        <span>
          暂无配置
        </span>
      </p>
    </div>
    <hite-beeper v-show="false" type="websocket" topics="dashboard_change"
      @beep="init"></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>
<style lang="scss">
.dashboardMeta-container {
  background: #1E2128;
  height: 100%;
  .dashboardMeta-main {
    height: 100%;
    overflow: auto;
    .widget-item {
      height: 100%;
      display: flex;
      flex-direction: column;
      position: relative;
      .widget-item-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 40px;
        padding: 0 18px 0 20px;
        background: #262A35;
        border: 1px solid #3D4355;
        border-radius: 8px 8px 0 0;
        position: relative;
        &::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 2px;
          height: 15px;
          background: #1890FF;
        }
        .title {
          font-size: 16px;
          font-weight: 600;
          color: #FFFFFF;
        }
        .btn-action .btn-action-btn {
          cursor: pointer;
        }
      }
      .widget-item-body {
        flex: 1;
        background: #2C303B;
        border: 1px solid #3D4355;
        border-top: 0 none;
        border-radius: 0 0 8px 8px;
        overflow: hidden;
        position: relative;
        .no-setting {
          height: 52px;
          position: absolute;
          top: 50%;
          width: 100%;
          transform: translateY(-50%);
          font-size: 16px;
          text-align: center;
          font-weight: 400;
          color: #fff;
        }
      }
      &.item-header-hide {
        border-radius: 8px 8px 0 0;
        .widget-item-header {
          position: absolute;
          left: 0;
          top: 0px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          height: 40px;
          padding: 0 18px 0 20px;
          background: transparent;
          border: 1px solid #3D4355;
          border-radius: 8px 8px 0 0;
          z-index: -1;
          opacity: 0;
          transition: opacity 0.5s ease-in-out;
        }
        .widget-item-body {
          border-radius: 8px;
        }
        &:hover {
          border-radius: 0;
          .widget-item-header {
            z-index: 999;
                opacity: 1;
          }
        }
      }
      
    }
    .no-config {
      margin: 0;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      span {
        display: inline-block;
        height: 50px;
        line-height: 50px;
        font-size: 16px;
        text-align: center;
        font-weight: 400;
        color: #fff;
      }
    }
  }
}
</style>