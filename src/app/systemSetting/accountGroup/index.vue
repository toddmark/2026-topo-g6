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
            <hite-button
              permission="sso:group:add"
              @click="accountGroupAdd"
              >新增</hite-button
            >
            <hite-button
              permission="sso:group:del"
              @click="accountGroupDelAll"
              >删除</hite-button
            >
            <upload-excel
              v-permission="['sso:group:add']"
              key="import"
              class="import-btn"
              :onSuccess="importSuccess"
              btnText="导入"
            >
              <hite-button :loading="importBtnLoading">导入</hite-button>
            </upload-excel>
            <hite-button
              key="export"
              permission="sso:group:add"
              class="export-btn"
              @click="exportResource"
              :loading="exportResourceLoading"
            >导出</hite-button
            >
          </template>
        </hite-main-table>
        <import-dialog
          v-if="importDialogConfig.visible"
          :visible="importDialogConfig.visible"
          :tableConfig="importDialogConfig.tableConfig"
          :list="importDialogConfig.list"
          @close="closeImportDialog"
        ></import-dialog>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" >
.accountGroup-container {
}
</style>
