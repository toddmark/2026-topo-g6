<template>
  <div class="list-cell">
    <div
      class="list-cell-item"
      :class="{
        'list-cell-item__highlight': column.highlight && cell === crtListCell,
      }"
      v-for="(cell, index) in list"
      :key="index"
      @click="(event) => listCellClick({ event, cell, index })"
    >
      <hite-cell-tooltip :value="getListCellVal({ cell, column })" />
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.list-cell {
  margin-left: -12px;
  margin-right: -12px;
  .list-cell-item {
    padding-left: 12px;
    padding-right: 12px;
    height: 37px;
    line-height: 36px;
    border-top: 1px solid var(--header-row-class-name-border-color);
    &:first-child {
      border-top: none;
      line-height: 37px;
    }

    &.list-cell-item__highlight {
      border: 1px solid var(--hite-static-table-list-cell-hl-border-color);
      background-color: var(--hite-static-table-list-cell-hl-bg-color);
      padding-left: 11px;
      padding-right: 11px;
      line-height: 35px;
    }
  }
}
</style>
