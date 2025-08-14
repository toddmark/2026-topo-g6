<template>
  <div
    class="subnet-c-tabs-container"
    v-hite-mini-loading-progress="loading"
    :element-progress-loading-text="localNode.loadingText"
    :element-progress-loading-attrs="
      JSON.stringify({ percentage: localNode.scanProgress || 0 })
    "
    :element-progress-loading-text-dot="localNode.loadingTextDot"
    element-progress-loading-border="true"
  >
    <el-tabs
      v-if="ifShowTabs"
      v-model="activeTab"
      class="subnet-c-tabs"
      @tab-click="handleTabClick"
    >
      <el-tab-pane label="棋盘格" name="checkerboard" key="checkerboard">
        <span class="label__customize" slot="label">棋盘格</span>
        <checkerboard
          ref="checkerboard"
          :node="localNode"
          :is-use-loading="isCheckboardUseLoading"
          @start="reload"
        />
      </el-tab-pane>
      <el-tab-pane label="列表" name="list" key="list">
        <span class="label__customize" slot="label">列表</span>
        <subnet-c-list
          v-if="ifListShown || activeTab === 'list'"
          :node="localNode"
          ref="subnetCList"
          @start="reload"
        />
      </el-tab-pane>
    </el-tabs>
    <hite-beeper
      type="websocket"
      :topics="'ip_scan_manual_' + node.subnet"
      @beep="reload"
    ></hite-beeper>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.subnet-c-tabs-container {
  height: 100%;

  .subnet-c-tabs {
    height: 100%;
    display: flex;
    flex-direction: column;

    ::v-deep {
      .el-tabs__header {
        margin-bottom: 0;
        border-bottom: none;

        .el-tabs__item {
          height: 36px;
          line-height: 36px;
          min-width: unset !important;
          padding: 0 !important;
          border-bottom: none;

          .label__customize {
            display: inline-block;
            font-weight: 400 !important;
            padding: 0 16px;
          }
        }
      }

      .el-tabs__content {
        flex: 1;

        & > .el-tab-pane {
          height: 100%;
        }
      }
    }
  }
}
</style>
