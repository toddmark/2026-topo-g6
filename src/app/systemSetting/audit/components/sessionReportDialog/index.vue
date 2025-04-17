<template>
  <hite-dialog
    class="session-report-dialog"
    title="会话统计"
    width="1000px"
    top="10vh"
    v-bind="$attrs"
    v-on="$listeners"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <hite-form
        class="session-sum-form"
        ref="form"
        :model="form"
        :rules="rules"
        label-width="50px"
        inline
      >
        <hite-form-item
          class="form-item-timeRange"
          label="时间"
          prop="timeRange"
        >
          <el-date-picker
            v-model="form.timeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd HH:mm:ss"
            :picker-options="pickerOptions"
            class="date-picker"
            :clearable="false"
            @change="timeRangeChange"
          >
          </el-date-picker>
        </hite-form-item>
        <hite-form-item label="">
          <hite-button class="search-btn" @click="search">查询</hite-button>
        </hite-form-item>
      </hite-form>
      <hite-main-table
        v-model="tableConfig"
        ref="table"
        :page="list"
        :searchBar="false"
        @load="loadPage"
      >
        <template v-slot:row="scope">
          <hite-cell-tooltip
            v-if="scope.column.name === 'loginCount'"
            :value="scope.row.loginCount"
            :is-link="scope.row.loginCount > 0"
            @click="openLoginCountDialog(scope)"
          />
          <hite-cell-tooltip
            v-else-if="scope.column.name === 'loginTimeCount'"
            :value="convertSeconds(scope.row.loginTimeCount)"
          />
          <hite-cell-tooltip
            v-else-if="scope.column.name === 'loginIps'"
            :value="displayLoginIps({ row: scope.row })"
          />
        </template>
      </hite-main-table>
    </div>
    <login-count-dialog
      v-if="loginCountDialogConfig.visible"
      :visible="loginCountDialogConfig.visible"
      :operator="loginCountDialogConfig.operator"
      :loginCount="loginCountDialogConfig.loginCount"
      :loginTimeCount="loginCountDialogConfig.loginTimeCount"
      :startTime="loginCountDialogConfig.startTime"
      :endTime="loginCountDialogConfig.endTime"
      @close="closeLoginCountDialog"
    />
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
.session-report-dialog {
  ::v-deep {
    .el-dialog__body {
      border-bottom-right-radius: 8px;
      border-bottom-left-radius: 8px;
      overflow: hidden;
    }
  }
}
.search-btn {
  height: 32px;
}
.session-sum-form {
  ::v-deep {
    .el-form-item {
      margin-bottom: 8px;
      padding-right: 5px !important;
    }
  }

  .form-item-timeRange {
    ::v-deep {
      .el-form-item__content {
        & > .iconfont {
          right: -35px !important;
        }
      }
    }
  }
}
</style>
