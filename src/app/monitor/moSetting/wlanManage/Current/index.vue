<template>
  <div class="container">
    <hite-main-table
      ref="table"
      v-model="tableConfig"
      :page="page"
      @load="loadPage"
    >
      <template v-slot:row="data">
        <hite-cell-tooltip
          v-if="data.column.name === 'onlineStatus'"
          :class="getOnlineStatusClassName(data.row.onlineStatus)"
          :value="__translateByEnum('ip_monitor_status', data.row.onlineStatus)"
        />
      </template>
    </hite-main-table>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.container {
  padding: 8px;
}
</style>
