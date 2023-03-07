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
            <hite-permission-button
              type="primary"
              permission="account:group:add"
              actionName="accountGroup"
              @click="accountGroupAdd"
              >新增</hite-permission-button
            >
            <hite-permission-button
              type="primary"
              permission="account:group:del"
              actionName="accountGroup"
              @click="accountGroupDelAll"
              >删除</hite-permission-button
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
  .pagination {
    margin-left: 24px;
    margin-right: 24px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>