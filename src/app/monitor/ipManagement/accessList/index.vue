<template>
  <div class="container ipManagement-container">
    <el-tabs v-model="selectedTab">
      <el-tab-pane name="access">
        <span class="label__customize" slot="label">准入监控</span>
        <Access />
      </el-tab-pane>
      <el-tab-pane name="binding" lazy>
        <span class="label__customize" slot="label">绑定监控</span>
        <Binding />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.el-tabs.el-tabs--top {
  height: 100%;
  display: flex;
  flex-direction: column;
  ::v-deep {
    .el-tabs__header {
      margin-bottom: 0px;
      .el-tabs__nav-next,
      .el-tabs__nav-prev {
        line-height: 36px;
      }

      .el-tabs__item {
        height: 36px;
        line-height: 36px;
        padding: 0;

        .label__customize {
          display: inline-block;
          padding: 0 14px;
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
</style>
