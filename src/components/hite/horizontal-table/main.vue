<template>
  <div class="hite-horizontal-table">
    <table>
      <tbody>
        <tr v-for="(row, rowIndex) in rows" :key="row.name">
          <th class="row-title" :style="getThStyle({ row })">
            <div class="cell">
              <hite-cell-tooltip :value="row.label" />
            </div>
          </th>
          <td
            class="row-value"
            v-for="column in list"
            :key="row.name + column[columnKey]"
          >
            <template v-if="row.type === Date || row.type === 'Date'">
              <div class="cell">
                <hite-cell-tooltip
                  :value="showDate(getCellValue(column, row))"
                />
              </div>
            </template>
            <template v-else>
              <div class="cell">
                <hite-cell-tooltip :value="column[row.name]" />
              </div>
            </template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>
.hite-horizontal-table table {
  border-collapse: collapse;
  width: 100%;
  table-layout: fixed;
}

.hite-horizontal-table tr {
  color: var(--basic-font-color);
}
.hite-horizontal-table th,
.hite-horizontal-table td {
  border: 1px solid var(--header-row-class-name-border-color);
  padding: 0px;
  text-align: left;
}
.hite-horizontal-table .row-title {
  font-weight: bold;
  background: var(--header-row-class-name-bg);
  border-color: var(--header-row-class-name-border-color);
}
.hite-horizontal-table .cell {
  padding: 0 12px;
  height: 36px;
  line-height: 36px;
}
</style>
