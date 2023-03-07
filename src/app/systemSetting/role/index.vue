<template>
  <div class="container role-container">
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
              permission="role:add"
              actionName="role"
              @click="roleAdd"
              >新增</hite-permission-button
            >
            <hite-permission-button
              type="primary"
              permission="role:del"
              actionName="role"
              @click="roleDelAll"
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

<style lang="scss">
.role-container {
  .pagination {
    margin-left: 24px;
    margin-right: 24px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>