<template>
  <div class="monitor-status-table" v-show="showTable">
    <div class="table-wrapper" v-for="order in orders" :key="order">
      <component
        :is="order"
        :list="listMap[order].list"
        :statusData="statusData"
      />
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.monitor-status-table {
  .table-wrapper {
    margin-top: 10px;
    &:first-child {
      margin-top: 0;
    }
  }
}
</style>
