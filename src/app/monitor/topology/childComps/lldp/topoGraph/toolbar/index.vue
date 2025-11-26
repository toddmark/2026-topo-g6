<template>
  <div class="header-tools">
    <div class="lldp-tools-panel">
      <!-- 导出LLDP数据 -->
      <el-tooltip
        key="exportLldpData"
        content="导出未监控设备"
        placement="bottom"
      >
        <span @click="clickToolItem('exportLldpData')" class="tools-item">
          <hite-svg-theme
            icon="#icon-a-excel1"
            style="padding-left: 2px; padding-right: 2px"
          />
        </span>
      </el-tooltip>
      <!-- 整图放大 -->
      <el-tooltip key="zoomOut" content="放大" placement="bottom">
        <span @click="clickToolItem('zoomOut')" class="tools-item">
          <hite-svg-theme icon="#icon-zhengtufangda" />
        </span>
      </el-tooltip>
      <!-- 整图缩小 -->
      <el-tooltip key="zoomIn" content="缩小" placement="bottom">
        <span @click="clickToolItem('zoomIn')" class="tools-item">
          <hite-svg-theme icon="#icon-zhengtusuoxiao" />
        </span>
      </el-tooltip>
      <!-- 自适应 -->
      <el-tooltip key="adjust" content="自适应" placement="bottom">
        <span @click="clickToolItem('adjust')" class="tools-item">
          <hite-svg-theme icon="#icon-zishiying" />
        </span>
      </el-tooltip>
      <!-- 还原 -->
      <el-tooltip key="restore" content="实际大小" placement="bottom">
        <span @click="clickToolItem('restore')" class="tools-item">
          <hite-svg-theme icon="#icon-huanyuan" />
        </span>
      </el-tooltip>
      <!-- 全屏 -->
      <el-tooltip key="fullscreen" content="全屏" placement="bottom">
        <span @click="clickToolItem('fullscreen')" class="tools-item">
          <hite-svg-theme :icon="'#icon-quanping-1'" />
        </span>
      </el-tooltip>

      <!-- 鹰眼 -->
      <el-tooltip key="eagleEye" content="鹰眼" placement="bottom">
        <span
          v-if="toolConfig.eagleEye"
          @click="clickToolItem('eagleEye')"
          class="tools-item"
        >
          <hite-svg-theme icon="#icon-yingyan-kai" />
        </span>
        <span v-else @click="clickToolItem('eagleEye')" class="tools-item">
          <hite-svg-theme icon="#icon-yingyan-guan" />
        </span>
      </el-tooltip>

      <!-- 快照 -->
      <el-tooltip key="snapshot" content="截图" placement="bottom">
        <span @click="clickToolItem('snapshot')" class="tools-item">
          <hite-svg-theme :icon="'#icon-kuaizhao'" />
        </span>
      </el-tooltip>

      <!-- 对齐方式 -->
      <el-tooltip key="alignType" content="布局方式" placement="bottom">
        <span class="tools-item">
          <el-popover placement="bottom-start" trigger="click">
            <div class="topo-tools-align-type-style float-left">
              <p @click="changeAlignType(item)" v-for="item in alignOptions">
                <span class="icon">
                  <hite-svg-theme :icon="item.icon || '#icon-yingyan'" />
                </span>
                <span class="label"> {{ item.label }} </span>
              </p>
            </div>
            <hite-svg-theme slot="reference" :icon="'#icon-duiqifangshi1'" />

            <div class="topo-tools-align-type-style float-left">
              <p @click="changeLayoutType(item)" v-for="item in layoutOptions">
                <span class="icon">
                  <hite-svg-theme :icon="item.icon || '#icon-yingyan'" />
                </span>
                <span class="label"> {{ item.label }} </span>
              </p>
            </div>
          </el-popover>
        </span>
      </el-tooltip>

      <!-- 快捷帮助 -->
      <el-tooltip key="help-lldp" content="快捷帮助" placement="bottom">
        <span class="tools-item">
          <el-popover placement="bottom-start" v-model="helpVisible">
            <div class="help-lldp">
              <div class="help-item">
                <div class="help-item-img">
                  <svg-icon
                    icon-class="lldp-add-link"
                    style="width: 60px; height: 20px"
                  />
                </div>
                <div class="help-item-text">待添加链路</div>
              </div>

              <div class="help-item">
                <div class="help-item-img">
                  <svg-icon
                    icon-class="lldp-question-link"
                    style="width: 60px; height: 14px"
                  />
                </div>
                <div class="help-item-text">待变更链路</div>
              </div>

              <div class="help-item">
                <div class="help-item-img">
                  <img src="@static/images/topo/help/rBlockPort.svg" alt="" />
                </div>
                <div class="help-item-text">阻塞链路与端口</div>
              </div>

              <div class="help-item">
                <div class="help-item-img" style="height: 40px">
                  <svg-icon
                    icon-class="lldp-unknown-equipment"
                    style="width: 40px; height: 40px"
                  />
                </div>
                <div class="help-item-text">未监控设备</div>
              </div>

              <div class="help-item">
                <div class="help-item-img">
                  <svg-icon
                    icon-class="lldp-lldp-num"
                    style="width: 31px; height: 20px"
                  />
                </div>
                <div class="help-item-text">LLDP条目数</div>
              </div>
            </div>
            <hite-svg-theme slot="reference" icon="#icon-a-ziyuan1" />
          </el-popover>
        </span>
      </el-tooltip>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.header-tools {
  position: relative;

  .lldp-tools-panel {
    width: 100%;
    height: 40px;
    background: var(--left-menu-bg);
    border-bottom: 1px solid var(--leftside-body-border-color);
    text-align: center;
    line-height: 40px;
    user-select: none;
  }

  .tools {

    &-item {
      display: inline-block;
      margin-left: 2px;
      margin-right: 2px;
      width: 26px;
      height: 100%;
      transition: all 0.2s;
      text-align: center;

      &:hover {
        cursor: pointer;
        transform: scale(1.5);
      }

      &.is-active {
        transform: scale(1.5);
      }

      i {
        font-size: 20px;
      }

      &.active {
        background: #000;
      }

      &.border {
        .hite-iconfont {
          border: 1px solid var(--text-color);
          scale: 0.9;
        }
      }
    }

    &-divider {
      height: 32px;
      background-color: var(--leftside-body-border-color);
    }

    &-search {
      width: 300px;
      user-select: none;
      ::v-deep .el-icon-arrow-up {
        transform: rotate(0);
        &:before {
          content: "\e778";
        }
      }
      ::v-deep .el-input-group__append {
        text-align: center;
      }
    }
  }

  .panel-left-enter-active,
  .panel-left-leave-active {
    transition: all 0.3s;
  }

  .panel-left-enter,
  .panel-left-leave-to {
    left: -50px;
  }

  .panel-left-enter-to,
  .panel-left-leave {
    left: 0px;
  }

  .add-list {
    transition: all 0.3s;
    position: absolute;
    top: 0;
    width: 50px;
    height: 100vh;
    // border-right: 1px solid #d9d9d9;
    border-right: 1px solid var(--leftside-body-border-color);
    // background: var(--basic-bg-color);
    background: var(--basic-bg-color);
    display: flex;
    flex-direction: column;
    align-items: center;
    overflow: hidden;

    .add-item {
      display: inline-block;
      margin-top: 5px;
      margin-bottom: 5px;
      width: 30px;
      height: 30px;
      cursor: move;

      img {
        width: 100%;
      }
    }

    .add-item-divider {
      margin: 0;
      width: 60%;
      background-color: var(--leftside-body-border-color);
    }
  }
}
</style>
<style lang="scss">
.topo-tools-align-type-style {
  margin: 2px;
  &.float-left {
    float: left;
  }

  p {
    padding-left: 12px;
    width: 140px;
    height: 34px;
    line-height: 34px;
    color: var(--basic-font-color);
    font-size: 14px;
    cursor: pointer;

    &.active,
    &:hover {
      color: var(--text-color-hover);
      background: var(--text-color-hover20);
    }

    .icon {
      display: inline-block;
      width: 24px;
      height: 24px;
    }

    .label {
      vertical-align: super;
    }
  }

  .node-style {
    padding-top: 5px;
    width: 200px;
    height: 60px;

    .icon {
      width: 70px;
      height: 50px;

      svg {
        width: 100%;
        height: 100%;
      }
    }
    .label {
      position: relative;
      top: -10px;
    }
  }

  .el-cascader-panel {
    .el-cascader-menu {
      .el-cascader-node {
        background-color: var(--basic-bg-color);
      }
    }
  }
}
</style>
