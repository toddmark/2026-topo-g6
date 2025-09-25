<template>
  <div class="kb-search">
    <div class="help-center-wrapper">
      <div class="title">知识查询</div>
      <help-center
        @select-card="handleCardSelect"
        :ifShowLoading="false"
        searchOnFirstTime
      />
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.kb-search {
  height: 100%;
  background: url("~static/images/knowledge-bg.png") no-repeat;
  background-size: cover;
  overflow: hidden;

  .help-center-wrapper {
    position: relative;
    top: 8.5%;
    margin: 0 auto;
    width: 59%;
    max-height: 83%;
    min-height: 301px;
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
        display: flex;
        flex-direction: column;
        .el-tab-pane {
          flex: 1;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          .help-center-content {
            flex: 1;
            padding: 0 24px;
            max-height: unset;
            .empty {
              padding-bottom: 48px;
            }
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
