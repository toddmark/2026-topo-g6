<template>
  <hite-static-table ref="table" :value="data" :config="tableConfig">
    <template v-slot:nestHeader="scope">
      <template v-if="scope.column.name === 'compareWithBaseline'">
        <el-checkbox
          :indeterminate="indeterminate[scope.column.name]"
          :value="checkAll[scope.column.name]"
          @change="
            (value, event) => handleCheckAllChange({ scope, value, event })
          "
        />
      </template>
      <template v-if="scope.column.name === 'compareWithLast'">
        <el-checkbox
          :indeterminate="indeterminate[scope.column.name]"
          :value="checkAll[scope.column.name]"
          @change="
            (value, event) => handleCheckAllChange({ scope, value, event })
          "
        />
      </template>
    </template>
    <template v-slot:row="scope">
      <template v-if="scope.column.name === 'compareWithBaseline'">
        <el-checkbox
          :value="scope.row[scope.column.name]"
          @change="(value, event) => handleCheckChange({ scope, value, event })"
        />
      </template>
      <template v-if="scope.column.name === 'compareWithLast'">
        <el-checkbox
          :value="scope.row[scope.column.name]"
          @change="(value, event) => handleCheckChange({ scope, value, event })"
        />
      </template>
    </template>
  </hite-static-table>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.static-table-container .static-table-wrapper {
  ::v-deep {
    .cell {
      padding-left: 10px !important;
      padding-right: 10px !important;
    }
  }
}
</style>
