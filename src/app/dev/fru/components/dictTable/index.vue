<template>
  <el-form class="dict-table">
    <div v-if="!disabled" class="btns-container">
      <div class="btns">
        <el-button type="text" @click="add">增加</el-button>
        <el-button @click="batchDel" type="text">删除</el-button>
      </div>
    </div>
    <hite-static-table ref="table" :value="tableData" :config="tableConfig">
      <template v-slot:row="scope">
        <template
          v-if="['label', 'value', 'description'].includes(scope.column.name)"
        >
          <hite-input
            v-model="scope.row[scope.column.name]"
            :disabled="disabled"
            @change="onIptChange"
          />
        </template>
      </template>
    </hite-static-table>
  </el-form>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dict-table {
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
  .static-table-container
    > .table-wrapper
    > .static-table-wrapper:has(> .el-table__fixed-right)
    .el-table__header
    tr:last-child
    .headerCellClassName:nth-last-child(3) {
    border-right: 1px solid var(--header-row-class-name-border-color);
  }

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
