<template>
  <div class="dashboard-container">
    <div class="left" :style="isUnfold? 'width: 260px; padding: 10px 16px;': 'width: 0px; padding: 10px 0px;'">
      <hite-permission-button type="primary" v-if="isUnfold" style="height: 32px; width: 100%;" permission="index:dashboard:add" @click="addDashboard">新建仪表盘</hite-permission-button>
      <ul class="dashboard-ul" v-if="isUnfold">
        <li :class="['dashboard-li', {active: (item.id === activeId && renameId !== item.id), rename: renameId === item.id}]" v-for="item in dashboardList" :key="item.id">
          <el-tooltip effect="dark" :content="item.label" placement="top" v-if="renameId !== item.id">
            <div class="label" @click="handleItem(item.id)">
              {{ item.label }}
            </div>
          </el-tooltip>
          <el-input class="label-input" v-model="renameLabel" v-if="renameId === item.id"></el-input>
          <svg-icon icon-class="rename" title="重命名" class="li-btn" class-name="rename" v-if="renameId !== item.id" @click="renameDashboard(item)" />
          <svg-icon icon-class="account-del" class="li-btn" class-name="account-del" v-if="renameId !== item.id" @click="delDashboard(item)" />
          <i class="li-btn el-icon-check" v-if="renameId === item.id" @click="rename(item)"></i>
          <i class="li-btn el-icon-close" v-if="renameId === item.id"  @click="unRename(item)"></i>
        </li>
      </ul>
      <div class="switch-div" @click="closeLeft">
        <svg-icon
            :icon-class="switchIcon"
            :key="switchIcon"
            style="width: 10px; height: 120px;"
          />
      </div>
    </div>
    <div class="main">
      <div class="action-box-view-wrapper" v-if="state === 'view'">
        <div class="action-box">
          <hite-permission-button type="primary" permission="index:dashboard:edit" @click="editDashboard">编辑</hite-permission-button>
        </div>
      </div>
      <div class="action-box-edit-wrapper" v-if="state === 'edit'">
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
            :key="item.i"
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
                      class="icon-item account-del"
                      icon-class="account-del"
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
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogSettingWidgetVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmSettingWidget">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper v-show="false" type="websocket" topics="dashboard_change"
      @beep="getDashboardList"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .dashboard-container {
    display: flex;
    background: #1E2128;
    height: 100%;
    .left {
      background: #313541;
      border-right: 1px solid #3D4355;
      position: relative;
      height: 100%;
      .dashboard-ul {
        padding: 0;
        margin: 0;
        padding-top: 13px;
        height: calc(100% - 32px);
        overflow-y: auto;
      }
      .dashboard-li {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 32px;
        line-height: 32px;
        padding-left: 0px;
        padding-right: 8px;
        position: relative;
        &.active {
          background: rgba(20,123,244,0.2);
        }
        &:not(.rename):hover {
            background: rgba(20,123,244,0.2);
        }
        .label {
          flex: 1;
          padding-left: 22px;
          font-size: 14px;
          font-weight: 400;
          color: #fff;
          cursor: pointer;
          white-space: nowrap;
          text-overflow: ellipsis;
          overflow: hidden;
        }
        .label-input {
          flex: 1;
          height: 32px;
          margin-left: 10px;
          margin-right: 5px;
          font-size: 14px;
          font-weight: 400;
          color: #FFFFFF;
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
      .switch-div {
        width: 10px;
        height: 120px;
        position: absolute;
        right: -10px;
        top: 250px;
        cursor: pointer;
        z-index: 999;
      }
    }
    .main {
      flex: 1;
      height: 100%;
      position: relative;
      display: flex;
      flex-direction: column;
      .action-box-view-wrapper {
        position: relative;
        width: 100%;
        height: 2px;
        z-index: 9999;
        .action-box {
          height: 48px;
          line-height: 48px;
          justify-content: flex-start;
          align-items: center;
          display: none;
          background: rgba(49,53,65,0.8);
          box-shadow: 0px 2px 8px 0px rgba(0,0,0,0.2);
          padding-left: 8px;
          .el-button {
            height: 32px;
          }
        }
        &:hover {
          .action-box {
            display: flex;
          }
        }

      }
      .action-box-edit-wrapper {
        height: 48px;
        line-height: 48px;
        .action-box {
          display: flex;
          justify-content: flex-start;
          align-items: center;
          height: 100%;
          background: #313541;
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
            line-height: 24px;
            margin-left: 8px;
            cursor: pointer;
            &:first-of-type {
              margin-left: 16px;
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
  }
</style>