<template>
  <div class="terminal-topo-tool">
    <!-- 整图放大 -->
    <el-tooltip key="zoomOut" content="放大" placement="bottom">
      <span @click="clickToolItem({ type: 'zoomOut' })" class="tools-item">
        <hite-svg-theme icon="#icon-zhengtufangda" />
      </span>
    </el-tooltip>
    <!-- 整图缩小 -->
    <el-tooltip key="zoomIn" content="缩小" placement="bottom">
      <span @click="clickToolItem({ type: 'zoomIn' })" class="tools-item">
        <hite-svg-theme icon="#icon-zhengtusuoxiao" />
      </span>
    </el-tooltip>
    <!-- 自适应 -->
    <el-tooltip key="adjust" content="自适应" placement="bottom">
      <span @click="clickToolItem({ type: 'adjust' })" class="tools-item">
        <hite-svg-theme icon="#icon-zishiying" />
      </span>
    </el-tooltip>
    <!-- 还原 -->
    <el-tooltip key="restore" content="实际大小" placement="bottom">
      <span @click="clickToolItem({ type: 'restore' })" class="tools-item">
        <hite-svg-theme icon="#icon-huanyuan" />
      </span>
    </el-tooltip>
    <!-- 全屏 -->
    <el-tooltip key="fullscreen" content="全屏" placement="bottom">
      <span @click="clickToolItem({ type: 'fullscreen' })" class="tools-item">
        <hite-svg-theme :icon="'#icon-quanping-1'" />
      </span>
    </el-tooltip>

    <el-tooltip key="layoutType" content="布局方式" placement="bottom">
      <span class="tools-item">
        <el-popover placement="bottom-start" trigger="click">
          <div class="topo-tools-align-type-style">
            <p
              @click="changeLayoutType(item)"
              v-for="item in layoutOptions"
              :key="item.value"
            >
              <span class="icon">
                <hite-svg-theme :icon="item.icon || '#icon-yingyan'" />
              </span>
              <span class="label"> {{ item.label }} </span>
            </p>
          </div>
          <hite-svg-theme slot="reference" :icon="'#icon-duiqifangshi1'" />
        </el-popover>
      </span>
    </el-tooltip>
    <el-tooltip
      v-if="!readonly"
      key="addPhyNode"
      content="点击添加物理图元"
      placement="bottom"
    >
      <span @click="clickToolItem({ type: 'addPhyNode' })" class="tools-item">
        <hite-svg-theme icon="#icon-tianjiajiedian" />
      </span>
    </el-tooltip>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.terminal-topo-tool {
  display: flex;
  background-color: var(--left-menu-bg);
  padding: 5px 16px;
  justify-content: center;
  border: 1px solid var(--basic-border-color);
  border-bottom: none;
  .tools-item {
    display: inline-block;
    margin-top: 3px;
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
