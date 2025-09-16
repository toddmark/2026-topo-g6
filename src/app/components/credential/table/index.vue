<template>
  <el-form class="credential-table">
    <div v-if="!disabled" class="btns-container">
      <div class="btns">
        <hite-button key="add" permission="resource:credential:add" type="text" @click="openCredentialDialog"
          >新增</hite-button
        >
        <el-button key="select" @click="openSelectCredentialDialog" type="text"
          >选择</el-button
        >
        <el-button key="del" @click="batchDel" type="text">删除</el-button>
      </div>
    </div>
    <hite-static-table
      ref="credentialTable"
      :config="tableConfig"
      :value="tableData"
    >
      <template v-slot:row="data">
        <template v-if="data.column.name == 'conditions'">
          <hite-cell-tooltip :value="displayConditions({ row: data.row })" />
        </template>
      </template>
    </hite-static-table>
    <update-credential-dialog
      v-if="credDialogCfg.visible"
      :visible="credDialogCfg.visible"
      :name="credDialogCfg.name"
      @success="updateSuccess"
      @close="closeCredentialDialog"
    ></update-credential-dialog>
    <select-credential-dialog
      v-if="selectCredDialogCfg.visible"
      :visible="selectCredDialogCfg.visible"
      :selectedIds="selectCredDialogCfg.selectedIds"
      @selectionChange="handleSelectionChange"
      @close="closeSelectCredentialDialog"
    />
  </el-form>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.credential-table {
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
}
.static-table-container .static-table-wrapper {
  ::v-deep {
    .cell {
      padding-left: 10px !important;
      padding-right: 10px !important;
    }
  }
}

::v-deep {
  .el-checkbox .el-checkbox__input.is-disabled .el-checkbox__inner {
    background-color: var(--el-checkbox__input-is-disabled-checkbox__inner-bg);
    border-color: var(--el-checkbox__input-is-disabled-checkbox__inner-border);
  }
  // .static-table-container
  //   > .table-wrapper
  //   > .static-table-wrapper:has(> .el-table__fixed-right)
  //   .el-table__header
  //   tr:last-child
  //   .headerCellClassName:nth-last-child(3) {
  //   border-right: 1px solid var(--header-row-class-name-border-color);
  // }

  .static-table-container
    > .table-wrapper
    > .static-table-wrapper
    .cellClassName
    .el-checkbox__input.is-disabled.is-checked
    .el-checkbox__inner,
  .static-table-container
    > .table-wrapper
    > .static-table-wrapper
    .headerCellClassName
    .el-checkbox__input.is-disabled.is-checked
    .el-checkbox__inner {
    background: var(--el-radio__inner-disabled-checked-bg);
    border: 1px solid
      var(--el-checkbox__input-is-disabled-checkbox__inner-border);
  }
}
</style>
