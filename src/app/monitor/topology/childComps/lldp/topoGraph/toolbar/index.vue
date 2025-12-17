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
      <el-tooltip key="showport" content="端口" placement="bottom">
        <span @click="clickToolItem('showport')" class="tools-item">
          <hite-svg-theme
            v-if="toolConfig.showPort"
            :icon="'#icon-duankou-xianshi'"
          />
          <hite-svg-theme v-else :icon="'#icon-duankou-buxianshi'" />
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
              <!-- 自定义插槽 -->
              <slot name="help-slot"></slot>
            </div>
            <hite-svg-theme slot="reference" icon="#icon-a-ziyuan1" />
          </el-popover>
        </span>
      </el-tooltip>

      <el-autocomplete
        key="search-auto-topo"
        ref="searchInput"
        class="tools-search"
        :popper-class="'topo-search-lldp-suggestion'"
        value-key="label"
        v-model="searchLabel"
        :fetch-suggestions="querySearch"
        placeholder="请输入内容"
        @select="autocompleteSelect"
        @keydown.native="onEnterInput"
        @focus="searchFocus"
        width="200px"
      >
        <template slot-scope="{ item }">
          <span v-if="item.catogory === 'hidden'" style="display: none"></span>
          <span
            class="label"
            v-else
            :title="`${item.label}`"
            :class="getOptionClass(item.value)"
          >
            <span class="label-text">{{ item.label }}</span>
            <!-- <i
              class="metaClass-label"
              v-if="item.resourceInfo && item.resourceInfo.metaClass"
              >{{ __getMetaLabel(item.resourceInfo.metaClass) }}</i
            > -->
          </span>
        </template>
        <div slot="append" class="search-append">
          <div class="button-item" @click="autocompleteSearch">
            <el-tooltip content="查询" placement="bottom">
              <hite-button icon="el-icon-search"></hite-button>
            </el-tooltip>
          </div>
          <!-- <div class="button-item" @click="clickToolItem('ip-location')">
            <el-tooltip content="IP定位" placement="bottom">
              <hite-button icon="&#xe6b3;"></hite-button>
            </el-tooltip>
          </div> -->
        </div>
      </el-autocomplete>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.header-tools {
  position: relative;

  .lldp-tools-panel {
    display: flex;
    padding-left: 15px;
    width: 100%;
    height: 40px;
    background: var(--left-menu-bg);
    border-bottom: 1px solid var(--leftside-body-border-color);
    text-align: left;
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
.help-lldp {
  padding: 0;
  width: 300px;
}
.help-container {
  padding: 10px;
  padding-bottom: 0;

  .help-item-title {
    padding-left: 10px;
    border-left: 2px solid #1890ff;
    font-size: 16px;
    font-weight: bold;
    color: var(--basic-font-color);
    margin-bottom: 10px;
  }

  .help-item-desc {
    font-size: 14px;
    color: var(--basic-font-color);
    margin-bottom: 5px;
    line-height: 1.5;
    padding-bottom: 15px;
    border-bottom: 1px solid #d9d9d9;
  }

  .img-container {
    padding-top: 10px;
    .list-item {
      display: flex;
      align-items: flex-start;
      margin-bottom: 10px;

      .help-item-img {
        width: 32px;
        height: 32px;
        margin-right: 10px;
        margin-top: 2px;
      }

      .help-item-text {
        font-size: 14px;
        color: var(--basic-font-color);
        line-height: 1.5;
      }
    }
  }
}
.topo-search-lldp-suggestion {

  .type-labelName,
  .type-resourceName,
  .type-manageIP,
  .type-MACaddress {
    margin-top: 28px;
    position: relative;
    overflow: visible;

    &::before {
      pointer-events: none;
      display: block;
      position: absolute;
      top: -25px;
      font-size: 14px;
      color: var(--basic-font-color);
      border-top: 1px solid #e0e3ea;
      opacity: 0.7;
      width: 80%;
      line-height: 30px;
    }
  }

  .type-labelName {
    &::before {
      content: "图元名称";
    }
  }

  .type-resourceName {
    &::before {
      content: "资源名称";
    }
  }

  .type-manageIP {
    &::before {
      content: "管理IP";
    }
  }

  .type-MACaddress {
    &::before {
      content: "MAC地址";
    }
  }

  .location-div {
    height: 33px;
    padding: 0 20px;
    border-top: 1px solid #e0e3ea;
    line-height: 32px;

    .location-span {
      font-size: 14px;
      line-height: 32px;
      color: #18afff;
      cursor: pointer;
    }
  }

  &.el-autocomplete-suggestion {
    border: 1px solid var(--topo-search-suggestion-border);
    background: var(--topo-search-suggestion-bg);

    .label {
      display: flex;
      padding-right: 5px;
      width: 230px;
      overflow: hidden;
      text-overflow: ellipsis;
      justify-content: space-between;
      .label-text {
        max-width: 150px;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .metaClass-label {
        font-size: 12px;
        color: #8c8c8c;
        font-style: normal;
        max-width: 80px;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
    li {
      color: var(--basic-font-color);
      text-overflow: unset;
      height: 34px;

      &.highlighted {
        background-color: var(--topo-search-suggestion-border);
      }

      &:hover {
        background-color: var(--topo-search-hover-bg);
      }
    }
  }

  &.only-ip-mac {
    .el-scrollbar {
      display: none;
    }

    .location-div {
      border-top: 0 none;
    }
  }
}
</style>
