<template>
  <div class="terminal-topo-tool">
    <!-- 鹰眼 -->
    <el-tooltip key="eagleEye" content="鹰眼" placement="bottom">
      <span
        v-if="eagleEyeSwitch"
        class="tools-item"
        @click="clickToolItem({ type: 'eagleEye' })"
      >
        <hite-svg-theme icon="#icon-yingyan-kai" />
      </span>
      <span
        v-else
        class="tools-item"
        @click="clickToolItem({ type: 'eagleEye' })"
      >
        <hite-svg-theme icon="#icon-yingyan-guan" />
      </span>
    </el-tooltip>
    <!-- 全屏 -->
    <el-tooltip key="fullscreen" content="全屏" placement="bottom">
      <span @click="clickToolItem({ type: 'fullscreen' })" class="tools-item">
        <hite-svg-theme :icon="'#icon-quanping-1'" />
      </span>
    </el-tooltip>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.terminal-topo-tool {
  display: flex;
  padding: 2px 0;
  justify-content: center;
  user-select: none;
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
