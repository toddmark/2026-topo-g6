<template>
  <div class="imported-table">
    <hite-main-table
      ref="table"
      v-model="tableConfig"
      :page="page"
      :immediate="false"
      highlight-current-row
      @rowClick="(row) => rowClick({ selectedRow: row })"
      @listCellClick="listCellClick"
      @load="loadPage"
    >
      <template v-slot:row="data"> </template>
    </hite-main-table>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.imported-table {
  height: 100%;
}
.imported-resource-dialog {
  .dialog-wrapper {
    padding: 16px;
  }
}
.green-column {
  ::v-deep {
    .link-tooltip-text {
      color: #339f28 !important;
    }
  }
}
.red-column {
  ::v-deep {
    .link-tooltip-text {
      color: #f84040 !important;
    }
  }
}

::v-deep {
  .static-table-container
    > .table-wrapper
    > .static-table-wrapper
    .el-table__row {
    cursor: pointer;
  }
}
</style>
