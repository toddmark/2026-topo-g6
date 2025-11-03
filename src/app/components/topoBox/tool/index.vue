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

    <!-- 鹰眼 -->
    <el-tooltip key="eagleEye" content="鹰眼" placement="bottom">
      <span
        v-if="eagleEyeSwitch"
        @click="clickToolItem({ type: 'eagleEye' })"
        class="tools-item"
      >
        <hite-svg-theme icon="#icon-yingyan-guan" />
      </span>
      <span
        v-else
        @click="clickToolItem({ type: 'eagleEye' })"
        class="tools-item"
      >
        <hite-svg-theme icon="#icon-yingyan-kai" />
      </span>
    </el-tooltip>
    <!-- 截图 -->
    <el-tooltip key="snapshot" content="截图" placement="bottom">
      <span @click="clickToolItem({ type: 'snapshot' })" class="tools-item">
        <hite-svg-theme :icon="'#icon-kuaizhao'" />
      </span>
    </el-tooltip>

    <el-tooltip key="layoutType" content="排列方式" placement="bottom">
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
          <hite-svg-theme slot="reference" :icon="'#icon-a-ziyuan2'" />
        </el-popover>
      </span>
    </el-tooltip>

    <!-- 生成链路 -->
    <el-tooltip v-if="showCreateLinkBtn" key="createLink" content="生成链路" placement="bottom">
      <span @click="clickToolItem({ type: 'createLink' })" class="tools-item">
        <hite-svg-theme :icon="'#icon-lianluxiabiao'" />
      </span>
    </el-tooltip>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.terminal-topo-tool {
  display: flex;
  background-color: var(--left-menu-bg);
  padding: 2px 16px;
  justify-content: center;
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
</style>
