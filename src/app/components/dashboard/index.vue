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
        v-if="widgets && widgets.length > 0 && showWdList"
      >
        <grid-item v-for="item in widgets"
          :x="item.x"
          :y="item.y"
          :w="item.w"
          :h="item.h"
          :i="item.i"
          :key="item.i">
          <div :class="['widget-item', {'item-header-hide': item.showLabel === '0'}]">
            <div class="widget-item-header" v-if="item.showLabel === '1'">
              <div class="title">{{ item.label }}</div>
              <div class="btn-action">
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
            <div :class="['btn-action-hide', { busy: item.busy }]" @click="refreshWidget(item)">
              <svg-icon
                :class="['icon-item refresh', { busy: item.busy }]"
                icon-class="refresh"
                title="刷新"
              />
            </div>
            <div class="widget-item-body">
              <component :is="item.name + '-chart'" :key="item.i" :ref="item.i" 
                :settingData="item.config" :dashboardType="dashboardType" :params="params" @isBusy="val => isBusy(item, val)"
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
    <hite-beeper type="websocket" topics="dashboard_change" @beep="init"></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>
<style lang="scss">
.dashboardMeta-container {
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
      .btn-action-hide {
        display: none;
        position: absolute;
        top: 4px;
        right: 4px;
        z-index: 99;
        width: 18px;
        height: 18px;
        background: var(--dashboard-widget-item-header-hide-bg);
        text-align: center;
        line-height: 18px;
        border-radius: 4px 4px 4px 4px;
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
          .btn-action-hide {
            display: block;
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
