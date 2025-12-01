<template>
  <div class="select-table">
    <div v-if="!disabled" class="btns-container">
      <div class="btns">
        <el-button key="add" type="text" @click="openDialog">选择</el-button>
        <el-button key="del" @click="batchDel" type="text">删除</el-button>
      </div>
    </div>

    <div class="table-container">
      <hite-main-table
        ref="table"
        v-model="tableConfig"
        :searchBar="false"
        :page="page"
        @load="loadPage"
      >
        <template v-slot:row="scope">
          <span
            v-if="scope.column.name === 'status'"
            :class="changeStatusColor(scope.row.status)"
          >
            <hite-enum
              :value="scope.row.status"
              :enum="'sso_account_status'"
            ></hite-enum>
          </span>
        </template>
      </hite-main-table>
    </div>
    <account-dialog
      v-if="dialogConfig.visible"
      :visible="dialogConfig.visible"
      :selectedAccountIds="dialogConfig.selectedAccountIds"
      @close="closeDialog"
      @confirm="confirmDialog"
    ></account-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.btns-container {
  border: 1px solid var(--header-row-class-name-border-color);
  border-bottom: none;
  padding: 3px 17px;
  ::v-deep {
    .el-button + .el-button {
      margin-left: 8px;
    }
  }
}
.table-container {
  height: 500px;
}
</style>
