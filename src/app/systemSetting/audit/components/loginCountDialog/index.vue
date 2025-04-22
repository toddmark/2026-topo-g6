<template>
  <hite-dialog
    class="login-count-dialog"
    title="会话统计"
    width="1000px"
    top="10vh"
    v-bind="$attrs"
    v-on="$listeners"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <div class="info">
        <div class="info-item" v-for="info in infoList" :key="info.name">
          <span class="info-label">{{ info.label }}：</span>
          <span class="info-value">
            <hite-placeholder
              v-if="info.name === 'loginTimeCount'"
              :value="convertSeconds(infoData[info.name])"
            />
            <hite-placeholder v-else :value="infoData[info.name]" />
          </span>
        </div>
      </div>
      <hite-main-table
        v-model="tableConfig"
        ref="table"
        :page="list"
        :searchBar="false"
        @load="loadPage"
      />
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 8px 8px 0;
  &::after {
    content: "";
    display: block;
    clear: both;
  }
}
.login-count-dialog {
  ::v-deep {
    .el-dialog__body {
      border-bottom-right-radius: 8px;
      border-bottom-left-radius: 8px;
      overflow: hidden;
    }
  }
}

.info {
  border: 1px solid var(--basic-border-color);
  border-bottom: none;
  display: flex;
  align-items: center;
  height: 36px;
  padding: 0 12px;
  .info-item {
    font-size: 14px;
    color: var(--basic-font-color);
    line-height: 22px;
    margin-left: 105px;
    &:first-child {
      margin-left: 0;
    }
  }
}
</style>
