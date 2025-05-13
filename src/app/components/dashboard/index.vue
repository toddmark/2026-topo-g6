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
        :margin="[4, 4]"
        :use-css-transforms="true"
        ref="gridLayout"
        v-if="widgets && widgets.length > 0 && showWdList"
      >
        <grid-item v-for="item in widgets"
          :x="item.x"
          :y="item.y"
          :w="item.w"
          :h="item.h"
          :i="item.i"
          :key="item.i"
          :id="'grid-item' + item.i"
          >
          <div :class="['widget-item', {'item-header-hide': item.showLabel === '0', 'full-screen': item.zoom}, 'widget-item' + item.i]" :id="'widget-item' + item.i">
            <div class="widget-item-header" v-if="item.showLabel === '1'">
              <div class="title">{{ item.label }}</div>
              <div class="btn-action">
                <span
                  class="btn-action-btn"
                  @click="zoomWidget(item)"
                  v-if="panelSumIndialog"
                >
                  <i class="iconfont zoom" :title="item.zoom? '缩小': '放大'">{{ item.zoom? '&#xe6ac;': '&#xe6ab;' }}</i>
                </span>
                <span
                  :class="['btn-action-btn', { busy: item.busy }]"
                  @click="refreshWidget(item)"
                >
                  <svg-icon
                    :class="['icon-item refresh', { busy: item.busy }]"
                    icon-class="refresh"
                    title="刷新"
                  />
                </span>
              </div>
            </div>
            <div class="widget-item-header-hide" v-else>
              <div class="header-hide-btn" @click="zoomWidget(item)" v-if="true || !$$dialogOpen">
                <i class="iconfont zoom" :title="item.zoom? '缩小': '放大'">{{ item.zoom? '&#xe6ac;': '&#xe6ab;' }}</i>
              </div>
              <div class="header-hide-btn" @click="refreshWidget(item)">
                <svg-icon
                  :class="['icon-item refresh', { busy: item.busy }]"
                  icon-class="refresh"
                  title="刷新"
                />
              </div>
            </div>
            <div class="widget-item-body">
              <component :is="item.name + '-chart'" :key="item.i" :ref="item.i"
                :settingData="item.config" :dashboardType="dashboardType" :params="params"
                @isBusy="val => isBusy(item, val)" :dashboardMetaId="dashboardMetaId"
                v-if="item.config.hasSetting"/>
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
    <hite-beeper type="websocket" :topics="'dashboard_change_' + dashboardId" @beep="init"></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>
<style lang="scss">
.dashboardMeta-container {
  height: 100%;
  background: var(--dashboard-bg);
  .dashboardMeta-main {
    height: 100%;
    overflow: auto;
    >.full-screen.widget-item {
      width: 100%;
      height: 100%;
      position: absolute;
      left: 0;
      top: 0;
      z-index: 999;
    }
    .widget-item {
      height: 100%;
      display: flex;
      flex-direction: column;
      position: relative;
      .widget-item-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 36px;
        padding: 0 18px 0 16px;
        background: var(--dashboard-widget-item-header-bg);
        border: 1px solid var(--dashboard-widget-item-border);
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
          font-size: 14px;
          font-weight: 600;
          color: var(--basic-font-color);
        }
        .btn-action .btn-action-btn {
          cursor: pointer;
          &.busy {
            cursor: not-allowed;
          }
          .icon-item {
            &.busy {
              animation: wheel-rotate 2s linear infinite;
            }
          }
        }
      }
      .widget-item-header-hide {
        display: none;
        position: absolute;
        top: 4px;
        right: 4px;
        z-index: 3000;
        height: 20px;
        padding: 0 2px;
        background: var(--dashboard-widget-item-header-hide-bg);
        line-height: 20px;
        border-radius: 4px 4px 4px 4px;
        // display: flex;
        justify-content: center;
        align-items: center;
        .header-hide-btn {
          width: 20px;
          height: 100%;
          line-height: 20px;
          text-align: center;
          cursor: pointer;
          &:nth-child(n + 2) {
            margin-left: 4px;
          }
          &.busy {
            cursor: not-allowed;
          }
          .icon-item {
            &.busy {
              animation: wheel-rotate 2s linear infinite;
            }
          }
        }
      }
      .zoom {
        color: #39ADFF;
      }
      .widget-item-body {
        flex: 1;
        background: var(--basic-bg-color);
        border: 1px solid var(--dashboard-widget-item-border);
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
          color: var(--basic-font-color);
        }
      }
      &.item-header-hide {
        border-radius: 8px 8px 0 0;
        .widget-item-body {
          border-radius: 8px;
          border-top: 1px solid var(--dashboard-widget-item-border);
        }
        &:hover {
          .widget-item-header-hide {
            display: flex;
          }
        }
      }

    }
    .no-config {
      margin: 0;
      height: 100%;
      min-height: 70vh;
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
        color: var(--basic-font-color);
      }
    }
    .widgetChart-container {
      margin: 0 auto;
    }
  }
  @keyframes wheel-rotate {
    from {
      transform: rotate(0);
    }
    to {
      transform: rotate(360deg);
    }

  }
}
</style>
