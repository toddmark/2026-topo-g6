<template>
  <div class="kb-search">
    <div class="help-center-wrapper">
      <div class="title">知识查询</div>
      <help-center @select-card="handleCardSelect" :ifShowLoading="false" />
    </div>
  </div>
</template>
<script src="./index"></script>
<style lang="scss" scoped>
.kb-search {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  background: url(/static/images/knowledge-bg.png) no-repeat;
  background-size: cover;

  .help-center-wrapper {
    height: 100%;
    width: 59%;
    height: 83%;
    min-width: 500px;
    max-width: 1000px;
    background: var(--knowledge-search-bg-color);
    box-shadow: var(--knowledge-search-box-shadow);
    border-radius: 16px;
    border: 1px solid var(--basic-border-color);
    display: flex;
    flex-direction: column;
    .title {
      font-size: 24px;
      font-weight: 600;
      color: var(--basic-font-color);
      line-height: 32px;
      text-align: center;
      margin-bottom: 16px;
      margin-top: 60px;
    }
  }
}

::v-deep {
  .hite-form .el-row .el-form-item {
    padding-right: 0 !important;
    margin-bottom: 0;
  }
  .help-center {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    .help-center-form {
      margin: 0 auto;
      width: 50%;
    }
    .el-tabs.el-tabs--top {
      flex: 1;
      display: flex;
      flex-direction: column;
      margin-top: 16px;
      overflow: hidden;
      .el-tabs__content {
        flex: 1;
        .el-tab-pane {
          height: 100%;
          .help-center-content {
            height: 100%;
            padding: 0 24px;
            max-height: unset;
          }
        }
      }
    }
    .word {
      width: 100%;
      margin-top: 0;
    }
    .el-tabs.el-tabs--top .el-tabs__header {
      margin: 0 25%;
    }
  }
}
</style>