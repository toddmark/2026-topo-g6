<template>
  <div class="kb-search">
    <div class="help-center-wrapper">
      <help-center @select-card="handleCardSelect" />
    </div>
  </div>
</template>
<script src="./index"></script>
<style lang="scss" scoped>
.kb-search {
  display: flex;
  justify-content: center;
  height: 100%;

  .help-center-wrapper {
    height: 100%;
    padding-top: 127px;
    width: 500px;
  }
}

::v-deep {
  .hite-form .el-row .el-form-item {
    padding-right: 0 !important;
  }
  .help-center {
    height: 100%;
    display: flex;
    flex-direction: column;
    .help-center-form {
      margin: 0;
    }
    .el-tabs.el-tabs--top {
      flex: 1;
      display: flex;
      flex-direction: column;
      .el-tabs__content {
        flex: 1;
        .el-tab-pane {
          height: calc(100% - 50px);
          .help-center-content {
            height: 100%;
            padding: 0 4px;
            max-height: unset;
            min-height: 300px;
          }
        }
      }
    }
    .word {
      width: 100%;
    }
    .el-tabs.el-tabs--top .el-tabs__header {
      margin: 0;
    }
  }
}
</style>