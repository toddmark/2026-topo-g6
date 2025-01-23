<template>
  <hite-main-table
    ref="table"
    v-model="tableConfig"
    :page="page"
    :searchBar="false"
    :immediate="false"
    highlight-current-row
    @rowClick="(row, index) => rowClick({ row, index })"
  >
    <template v-slot:row="scope">
      <hite-cell-tooltip
        v-if="scope.column.name === 'level'"
        :value="getLevelLabel(scope.row[scope.column.name])"
        use-default-slot
      >
        <span :style="{ color: getLevelColor(scope.row[scope.column.name]) }">
          {{ getLevelLabel(scope.row[scope.column.name]) }}
        </span>
      </hite-cell-tooltip>
      <span v-if="scope.column.name =='value'">{{scope.row.value != null && scope.row.value !== ''? (scope.row.value + scope.row.unit): ''}}</span>
    </template>
  </hite-main-table>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
::v-deep {
  .static-table-container
    > .table-wrapper
    > .static-table-wrapper
    .el-table__row {
    cursor: pointer;
  }
}
</style>
