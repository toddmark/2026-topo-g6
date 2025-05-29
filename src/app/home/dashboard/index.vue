<template>
  <div class="container dashboard-container">
    <left-right-template :leftWidth="260" height="100%" mode="switch">
      <div slot="leftside" class="leftsideBody">
        <hite-button style="height: 32px; width: 100%;" permission="index:dashboard:add" @click="addDashboard">新建仪表盘</hite-button>
        <ul class="hite-ul">
          <li :class="['tooltip-li', {active: (item.id === activeId && renameId !== item.id), rename: renameId === item.id}]" v-for="item in dashboardList" :key="item.id">
            <hite-tooltip effect="dark" :content="item.label" placement="top" v-if="renameId !== item.id">
              <div class="label" @click="getItem(item.id)">
                {{ item.label }}
              </div>
            </hite-tooltip>
            <el-input class="label-input" v-model="renameLabel" v-if="renameId === item.id"></el-input>
            <svg-icon icon-class="rename" title="重命名" class="li-btn" class-name="rename" v-if="renameId !== item.id && $hasPermission('index:dashboard:edit')" @click="renameDashboard(item)" />
            <i :class="['li-btn iconfont', {'li-btn-disabled': item.flag === '0'}]" v-if="renameId !== item.id && $hasPermission('index:dashboard:del')" @click="item.flag !== '0'? delDashboard(item): null">&#xe691;</i>
            <i :class="['li-btn iconfont']" v-if="isDevMode" @click="exportDashboard({ item })" title="导出">&#xe6ed;</i>
            <i :class="['li-btn iconfont']" v-if="isDevMode" @click="openNameKeyDialog({ item })" title="编辑name字段">&#xe692;</i>
            <i class="li-btn el-icon-check" v-if="renameId === item.id" @click="rename(item)"></i>
            <i class="li-btn el-icon-close" v-if="renameId === item.id"  @click="unRename(item)"></i>
          </li>
        </ul>
      </div>
      <div slot="rightside"  class="rightsideBody">
        <div class="action-box-edit-wrapper" v-if="dashboardList && dashboardList.length > 0">
          <div class="action-box">
            <template v-if="state === 'view'">
              <el-tooltip content="编辑" placement="bottom" v-if="$hasPermission('index:dashboard:edit')">
                <span @click="editDashboard" class="tools-item">
                  <hite-svg-theme icon="#icon-bianji" />
                </span>
              </el-tooltip>
            </template>
            <template v-if="state === 'edit'">
              <el-tooltip content="返回" placement="bottom">
                <span @click="goback" class="tools-item">
                  <hite-svg-theme icon="#icon-tuichubianji" />
                </span>
              </el-tooltip>
              <el-tooltip content="保存" placement="bottom" v-if="$hasPermission('index:dashboard:edit')">
                <span @click="save" class="tools-item">
                  <hite-svg-theme icon="#icon-baocun" />
                </span>
              </el-tooltip>
              <el-tooltip content="添加面板" placement="bottom" v-if="$hasPermission('index:dashboard:edit')">
                <span @click="addWidget" class="tools-item">
                  <hite-svg-theme icon="#icon-add-widget" />
                </span>
              </el-tooltip>
            </template>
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
              @move="chartMoveEvent"
              drag-allow-from=".widget-item-header"
              drag-ignore-from=".widget-item-body"
            >
              <div class="widget-item">
                <div class="widget-item-header">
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
                      v-if="state === 'edit' && $hasPermission('index:dashboard:del')"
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
                  <component :is="item.name + '-chart'" :key="item.i" :ref="item.i"
                    :settingData="item.config" :dashboardType="dashboardType" @isBusy="val => isBusy(item, val)"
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
      </div>
    </left-right-template>
    <hite-dialog
      title="仪表盘"
      :visible.sync="dialogAddDashboardVisible"
      width="30%"
      :close-on-click-modal="false"
      @close="dialogDel"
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
        <hite-button type="default" @click="dialogDel()">取消</hite-button>
        <hite-button @click="dialogAdd">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="选择面板" :visible.sync="dialogAddWidgetVisible" width="1275px" height="80%" @close="closeDialogAddWidget">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-model="widgetTableConfig" v-if="dialogAddWidgetVisible" :page="widgetPage" @load="getWidgetList"
            @selectionChange="selectWidgetChange">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeDialogAddWidget">取消</hite-button>
        <hite-button :disabled="selectedWidget == null" @click="confirmAddWidget">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog :title="dialogSettingWidgetTitle" :visible.sync="dialogSettingWidgetVisible" width="1200px" @close="closeSettingWidgetDialog">
      <div class="dialog-wrapper">
        <component :is="copyItem.name + '-setting'" v-if="dialogSettingWidgetVisible" :ref="copyItem.name + 'Setting'" :data="copyItem" :dashboardType="dashboardType"/>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSettingWidgetDialog">取消</hite-button>
        <hite-button @click="confirmSettingWidget">确定</hite-button>
      </div>
    </hite-dialog>
    <NameKeyDialog
      v-if="nameKeyDialogCfg.visible"
      :visible="nameKeyDialogCfg.visible"
      :id="nameKeyDialogCfg.id"
      @success="handleNameKeyDialogSuccess"
      @close="closeNameKeyDialog"
    />
    <hite-beeper type="websocket" :topics="'dashboard_change_' + activeId" @beep="refreshDetail"></hite-beeper>
    <hite-beeper type="websocket" topics="dashboard_delete" @beep="refreshDashboardList"></hite-beeper>
    <hite-beeper type="websocket" topics="dashboard_label_change" @beep="getDashboardList"></hite-beeper>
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
            font-size: 16px;
            line-height: 32px;
            color: #39ADFF;
            padding: 0px 2px;
            cursor: pointer;
            &:not(:first-of-type) {
              margin-left: 2px;
            }
            &.li-btn-disabled {
              cursor: not-allowed;
              color: #C0C4CC;
            }
          }
        }
      }
    }
    .rightsideBody {
      padding: 0;
      background: var(--dashboard-bg);
      border-radius: 0;
      .action-box-view-wrapper {
        width: 100%;
        height: 2px;
        position: relative;
        z-index: 9999;
        .action-box {
          height: 40px;
          line-height: 40px;
          justify-content: flex-start;
          align-items: center;
          display: none;
          background: var(--dashboard-action-box-hover-bg);
          box-shadow: 0px 2px 8px 0px rgba(0,0,0,0.2);
          backdrop-filter: blur(2px);
          padding-left: 8px;
          .el-button {
            height: 32px;
          }
          .tools-item {
            display: inline-block;
            margin-left: 4px;
            margin-right: 4px;
            width: 26px;
            height: 26px;
            transition: all 0.2s;
            text-align: center;
            line-height: 26px;
            &:hover {
              cursor: pointer;
              transform: scale(1.5);
            }
          }
        }
        &:hover {
          .action-box {
            display: flex;
          }
        }
        .img-icon {
          display: inline-block;
          line-height: 22px;
          width: 24px;
          height: 24px;
          text-align: center;
          border: 1px solid var(--basic-border-color);
          border-radius: 4px 4px 4px 4px;
          background: rgba(199,208,229,0.1);
          margin-left: 8px;
          cursor: pointer;
          &:first-of-type {
            margin-left: 16px;
          }
        }
      }
      .action-box-edit-wrapper {
        height: 40px;
        line-height: 40px;
        .action-box {
          display: flex;
          justify-content: flex-start;
          align-items: center;
          height: 100%;
          background: var(--dashboard-action-box-bg);
          box-shadow: 0px 2px 8px 0px rgba(0,0,0,0.2);
          padding-left: 8px;
          .el-button {
            height: 32px;
          }
          .el-button + .el-button {
            margin-left: 8px;
          }
          .img-icon {
            display: inline-block;
            line-height: 22px;
            width: 24px;
            height: 24px;
            text-align: center;
            border: 1px solid var(--basic-border-color);
            border-radius: 4px 4px 4px 4px;
            background: rgba(199,208,229,0.1);
            margin-left: 8px;
            cursor: pointer;
            &:first-of-type {
              margin-left: 16px;
            }
          }
          .tools-item {
            display: inline-block;
            margin-left: 4px;
            margin-right: 4px;
            width: 26px;
            height: 26px;
            transition: all 0.2s;
            text-align: center;
            line-height: 26px;
            &:hover {
              cursor: pointer;
              transform: scale(1.5);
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
            .widgetChart-container {
              overflow-x: auto;
              overflow-y: hidden;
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
  .widgetDialog-container {
    .main-collapse-wrapper {
      .main-content {
        overflow: visible;
        .hite-form {
          .el-form-item {
            .el-form-item__content {
              line-height: 32px;
              .el-checkbox {
                height: 32px;
                line-height: 32px;
              }
              .el-checkbox-group {
                line-height: 32px;
                .el-checkbox {
                  .el-checkbox__input {
                    line-height: 32px;
                  }
                }
              }
            }
          }
        }
        .content {
          padding: 16px 20px 0px 20px;
        }
      }
    }
  }
</style>
