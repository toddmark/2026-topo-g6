<template>
  <div class="container accountGroup-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button type="primary" @click="accountGroupAdd"
              >新增</hite-button
            >
            <hite-button type="primary" @click="accountGroupDelAll"
              >删除</hite-button
            >
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>
  
<script src="./index.js">
</script>

<style lang="scss" >
.accountGroup-container {
  .el-table .el-table__body td .cell:empty::after,
  .el-table .el-table__body td .cell > span:empty::after,
  .el-table .el-table__body td .cell .approval:empty::after,
  .el-table .el-table__body td .cell div:empty::after,
  .el-table .el-table__body td .cell .line-limit-length:empty::after {
    content: "--";
  }

  .btns-wrapper {
    margin-bottom: 12px;
  }
  .pagination {
    margin-left: 24px;
    margin-right: 24px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>