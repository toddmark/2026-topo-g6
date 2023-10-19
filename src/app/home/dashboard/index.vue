<template>
  <div class="container dashboard-container">
    <left-right-template :leftWidth="260" height="100%" mode="switch">
      <div slot="leftside" class="leftsideBody">
        <hite-permission-button type="primary" style="height: 32px; width: 100%;" permission="index:dashboard:add" @click="addDashboard">新建仪表盘</hite-permission-button>
        <ul class="hite-ul">
          <li :class="['tooltip-li', {active: (item.id === activeId && renameId !== item.id), rename: renameId === item.id}]" v-for="item in dashboardList" :key="item.id">
            <el-tooltip effect="dark" :content="item.label" placement="top" v-if="renameId !== item.id">
              <div class="label" @click="handleItem(item.id)">
                {{ item.label }}
              </div>
            </el-tooltip>
            <el-input class="label-input" v-model="renameLabel" v-if="renameId === item.id"></el-input>
            <svg-icon icon-class="rename" title="重命名" class="li-btn" class-name="rename" v-if="renameId !== item.id" @click="renameDashboard(item)" />
            <svg-icon icon-class="delete" class="li-btn" class-name="delete" v-if="renameId !== item.id" @click="delDashboard(item)" />
            <i class="li-btn el-icon-check" v-if="renameId === item.id" @click="rename(item)"></i>
            <i class="li-btn el-icon-close" v-if="renameId === item.id"  @click="unRename(item)"></i>
          </li>
        </ul>
      </div>
      <div slot="rightside"  class="rightsideBody">
        <div class="pin-wrapper" v-if="state === 'view' && dashboardList && dashboardList.length > 0">
          <div class="pin-icon" v-if="pinFlag === false" @mouseenter="pinClick">
            <svg-icon icon-class="dashboard-pin" class="dashboard-pin" />
          </div>
          <div class="action-box-view-wrapper"  v-else-if="pinFlag">
            <div class="action-box" @mouseleave="pinClose">
              <hite-permission-button type="primary" permission="index:dashboard:edit" @click.prevent="editDashboard">编辑</hite-permission-button>
            </div>
          </div>
        </div>
        <div class="action-box-edit-wrapper" v-else-if="state === 'edit' && dashboardList && dashboardList.length > 0">
          <div class="action-box">
            <div class="img-icon" title="返回" @click="goback">
              <svg-icon icon-class="backup" style="width: 24px; height: 24px;" class-name="backup" />
            </div>
            <div class="img-icon" title="保存" @click="save">
              <svg-icon icon-class="save" style="width: 24px; height: 24px;" class-name="save" />
            </div>
            <div class="img-icon" title="添加面板" @click="addWidget">
              <svg-icon icon-class="add-widget" style="width: 24px; height: 24px;" class-name="add-widget" />
            </div>
          </div>
        </div>
        <div class="main-context" ref="mainContext">
          <grid-layout
            :layout="widgets"
            :col-num="24"
            :row-height="rowHeight"
            :is-draggable="state === 'edit'? true: false"
            :is-resizable="state === 'edit'? true: false"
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
              :key="item.i"
              @resized="chartResizedEvent(item.i)"
              drag-allow-from=".widget-item-header"
              drag-ignore-from=".widget-item-body"
            >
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
                    <span
                      class="btn-action-btn"
                      @click="settingWidget(item)"
                      v-if="state === 'edit'"
                    >
                      <svg-icon
                        class="icon-item setting"
                        icon-class="setting"
                        title="设置"
                      />
                    </span>
                    <span
                      class="btn-action-btn"
                      @click="copyWidget(item)"
                      v-if="state === 'edit'"
                    >
                      <svg-icon
                        class="icon-item copy"
                        icon-class="copy"
                        title="复制"
                      />
                    </span>
                    <span 
                      class="btn-action-btn"
                      @click="delWidget(item)"
                      v-if="state === 'edit'"
                    >
                      <svg-icon
                        class="icon-item delete"
                        icon-class="delete"
                        title="删除"
                      />
                    </span>
                  </div>
                </div>
                <div class="widget-item-body">
                  <component :is="item.name + '-chart'" :key="item.i" :ref="item.i" :settingData="item.config" v-if="item.config.hasSetting"/>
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
      </div>
    </left-right-template>
    <hite-dialog
      title="新增仪表盘"
      :visible.sync="dialogAddDashboardVisible"
      width="30%"
      :show-close="false"
      :close-on-click-modal="false"
      @close="dialogAddDashboardVisible = false"
      :close-on-press-escape="false"
      destroy-on-close
    >
      <hite-form
        :model="addForm"
        :rules="addRules"
        label-position="right"
        label-width="80px"
        ref="addDashboardForm"
        class="dialog-form"
      >
        <hite-form-item label="名称" prop="label">
          <hite-input v-model="addForm.label" placeholder="请输入"></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogDel()">取消</hite-button>
        <hite-button type="primary" @click="dialogAdd">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="添加面板" :visible.sync="dialogAddWidgetVisible" width="1275px" height="80%" :close-on-click-modal="false" destroy-on-close>
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-model="widgetTableConfig" :page="widgetPage" @load="getWidgetList">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogAddWidgetVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmWidget">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="面板配置" :visible.sync="dialogSettingWidgetVisible" width="1000px" :close-on-click-modal="false" destroy-on-close>
      <div class="dialog-wrapper">
        <resource-dialog v-if="currWidget && currWidget.name === 'resource'" ref="resourceDialog" :key="currWidget.i" :data="currWidget"></resource-dialog>
        <ip_status-dialog v-if="currWidget && currWidget.name === 'ip_status'" ref="ipStatusDialog" :key="currWidget.i" :data="currWidget"></ip_status-dialog>
        <concerned_indicators-dialog v-if="currWidget && currWidget.name === 'concerned_indicators'" ref="focusIndicatorDialog" :key="currWidget.i" :data="currWidget"></concerned_indicators-dialog>
        <performance-dialog v-if="currWidget && currWidget.name === 'performance'" ref="performanceTrendDialog" :key="currWidget.i" :data="currWidget"></performance-dialog>
        <alarm-dialog v-if="currWidget && currWidget.name === 'alarm'" ref="alarmdDialog" :key="currWidget.i" :data="currWidget"></alarm-dialog>
        <memory-dialog v-if="currWidget && currWidget.name === 'memory'" ref="memoryDialog" :key="currWidget.i" :data="currWidget"></memory-dialog>
        <basic_info-dialog v-if="currWidget && currWidget.name === 'basic_info'" ref="basicInfoDialog" :key="currWidget.i" :data="currWidget"></basic_info-dialog>
        <hardware-dialog v-if="currWidget && currWidget.name === 'hardware'" ref="hardwareDialog" :key="currWidget.i" :data="currWidget"></hardware-dialog>
        <host_hardware-dialog v-if="currWidget && currWidget.name === 'host_hardware'" ref="host_hardwareDialog" :key="currWidget.i" :data="currWidget"></host_hardware-dialog>
        <network_hardware-dialog v-if="currWidget && currWidget.name === 'network_hardware'" ref="network_hardwareDialog" :key="currWidget.i" :data="currWidget"></network_hardware-dialog>
        <vlan-dialog v-if="currWidget && currWidget.name === 'vlan'" ref="vlanDialog" :key="currWidget.i" :data="currWidget"></vlan-dialog>
        <latest_sampling-dialog v-if="currWidget && currWidget.name === 'latest_sampling'" ref="latest_samplingDialog" :key="currWidget.i" :data="currWidget"></latest_sampling-dialog>
        <port_table-dialog v-if="currWidget && currWidget.name === 'port_table'" ref="port_tableDialog" :key="currWidget.i" :data="currWidget"></port_table-dialog>
        <topN-dialog v-if="currWidget && currWidget.name === 'topN'" ref="topNDialog" :key="currWidget.i" :data="currWidget"></topN-dialog>
        <alarm_statistic-dialog v-if="currWidget && currWidget.name === 'alarm_statistic'" ref="alarm_statisticDialog" :key="currWidget.i" :data="currWidget"></alarm_statistic-dialog>
        <alarm_trend-dialog v-if="currWidget && currWidget.name === 'alarm_trend'" ref="alarm_trendDialog" :key="currWidget.i" :data="currWidget"></alarm_trend-dialog>
        <lldp-dialog v-if="currWidget && currWidget.name === 'lldp'" ref="lldpDialog" :key="currWidget.i" :data="currWidget"></lldp-dialog>
        <port_panel-dialog v-if="currWidget && currWidget.name === 'port_panel'" ref="port_panelDialog" :key="currWidget.i" :data="currWidget"></port_panel-dialog>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogSettingWidgetVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmSettingWidget">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper type="websocket" topics="dashboard_change" @beep="getDashboardList"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .dashboard-container {
    height: 100%;
    .leftsideBody {
      .hite-ul {
        padding-top: 13px;
        height: calc(100% - 32px);
        .tooltip-li {
          &.rename {
            background: none;
          }
          .label-input {
            flex: 1;
            height: 32px;
            margin-left: 10px;
            margin-right: 5px;
            font-size: 14px;
            font-weight: 400;
          }
          .li-btn {
            width: 20px;
            height: 32px;
            line-height: 32px;
            color: #39ADFF;
            padding: 0px 2px;
            cursor: pointer;
            &:not(:first-of-type) {
              margin-left: 2px;
            }
          }
        }
      }
    }
    .rightsideBody {
      padding: 0;
      .pin-wrapper {
        height: 12px;
        margin-bottom: -4px;
        z-index: 999;
        .pin-icon {
          position: relative;
          width: 80px;
          height: 100%;
          margin: 0 auto;
          cursor: pointer;
        }
        .dashboard-pin {
          position: absolute;
          width: 80px;
          height: 4px;
          left: 50%;
          transform: translateX(-50%);
          top: 4px;
        }
      }
      .action-box-view-wrapper {
        height: 48px;
        line-height: 48px;
        margin: 0 auto;
        .action-box {
          display: flex;
          width: 128px;
          height: 48px;
          line-height: 48px;
          margin: 0 auto;
          justify-content: center;
          align-items: center;
          background: var(--dashboard-action-box-hover-bg);
          box-shadow: 0px 2px 8px 0px rgba(0,0,0,0.2);
          .el-button {
            height: 32px;
          }
        }

      }
      .action-box-edit-wrapper {
        display: inline-block;
        height: 48px;
        line-height: 48px;
        margin: 0 auto;
        .action-box {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100%;
          background: var(--dashboard-action-box-bg);
          box-shadow: 0px 2px 8px 0px rgba(0,0,0,0.2);
          padding-left: 20px;
          padding-right: 20px;
          .el-button {
            height: 32px;
          }
          .el-button + .el-button {
            margin-left: 8px;
          }
          .img-icon {
            display: inline-block;
            line-height: 24px;
            cursor: pointer;
            &:nth-child(n + 2) {
              margin-left: 8px;
            }
          }
        }
      }
      .main-context {
        flex: 1;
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
              font-size: 16px;
              font-weight: 600;
              color: var(--basic-font-color);
            }
            .btn-action .btn-action-btn {
              cursor: pointer;
            }
          }
          .widget-item-body {
            flex: 1;
            background: var(--dashboard-widget-item-body-bg);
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
              background: var(--dashboard-widget-item-header-hide-bg);
              backdrop-filter: blur(2px);
              border: 1px solid var(--dashboard-widget-item-border);
              border-radius: 8px 8px 0 0;
              z-index: -1;
              transition: opacity 0.5s ease-in-out;
            }
            .widget-item-body {
              border-radius: 8px;
              border-top: 1px solid var(--dashboard-widget-item-border);
            }
            &:hover {
              border-radius: 0;
              .widget-item-header {
                z-index: 999;
              }
              .widget-item-body {
                border-top: 1px solid transparent;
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
      }

    }
  }
</style>