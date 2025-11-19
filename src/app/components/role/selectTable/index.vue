<template>
  <div class="select-table">
    <div v-if="!disabled" class="btns-container">
      <div class="btns">
        <el-button key="add" type="text" @click="openRoleDialog"
          >选择</el-button
        >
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
        <template v-slot:row="data">
          <span v-if="data.column.name === 'type'">
            <span v-if="data.row.type === 'custom'">自定义</span>
            <span v-if="data.row.type === 'ipRange'">网段限定</span>
            <span v-if="data.row.type === 'resource'">资源限定</span>
          </span>
        </template>
      </hite-main-table>
    </div>
    <role-dialog
      v-if="roleDialogConfig.visible"
      :visible="roleDialogConfig.visible"
      :selectedRoleIds="roleDialogConfig.selectedRoleIds"
      @close="closeRoleDialog"
      @confirm="confirmRoleDialog"
    ></role-dialog>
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
