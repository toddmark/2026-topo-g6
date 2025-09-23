<template>
  <div class="container account-container" v-loading="loading">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button
              permission="sso:account:add"
              key="add"
              @click="toAddPage"
              >新增</hite-button
            >
            <hite-button
              permission="sso:account:del"
              key="del"
              @click="batchDel"
              >删除</hite-button
            >
          </template>
          <template slot-scope="scope" slot="row">
            <span
              v-if="scope.column.name === 'status'"
              :class="changeStatusColor(scope.row.status)"
            >
              <hite-enum
                :value="scope.row.status"
                enum="sso_account_status"
              ></hite-enum>
            </span>
          </template>
        </hite-main-table>
      </div>
    </div>

    <generate-token-dialog
      v-if="generateTokenDialogCfg.visible"
      :visible="generateTokenDialogCfg.visible"
      :id="generateTokenDialogCfg.id"
      @close="closeGenerateTokenDialog"
    />
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss">
.account-container {
  .passwd-content-form {
    margin-top: 16px;
    padding-left: 20px;
    padding-right: 20px;
  }
}
</style>

<style lang="scss" scoped>
.passwd-content-form,
.token-setting-content-form {
  margin-top: 16px;
  padding-left: 20px;
  padding-right: 20px;
}
.time {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  .time-picker {
    flex: 1;
  }
  ::v-deep {
    .el-input__prefix {
      line-height: 32px;
    }
    .el-date-editor.el-input {
      width: 100%;
    }
  }
  .separator {
    color: var(--basic-font-color);
    padding-left: 2px;
    padding-right: 2px;
  }
}
.tip {
  margin-left: -8px;
  margin-right: -8px;
  .tip-icon {
    height: 48px;
    line-height: 48px;
    padding: 0 16px;
    background: rgba(20, 123, 244, 0.3);
    border-radius: 2px 2px 2px 2px;
    .tip-content {
      margin-left: 8px;
      font-size: 14px;
      font-weight: 400;
      color: #39adff;
    }
  }
}
.tip-avatar {
  position: relative;
  width: 120px;
  height: 120px;
  margin-left: auto;
  margin-right: auto;
  .user-avatar {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    overflow: hidden;
  }
  .user-sub-avatar {
    width: 36px;
    height: 36px;
    border-radius: 18px;
    overflow: hidden;
    position: absolute;
    right: 0;
    bottom: 0;
  }
}
</style>
