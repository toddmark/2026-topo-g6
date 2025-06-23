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
          v-if="data.column.name === 'acLabel'"
          :value="data.row.acLabel"
          is-link
          @click="openAcPerformanceDialog(data.row)"
        />

        <hite-cell-tooltip
          v-if="data.column.name === 'runState'"
          :class="getOnlineStatusClassName(data.row.runState)"
          :value="__translateByEnum('ap_status_type', data.row.runState)"
        />
      </template>
    </hite-main-table>

    <ResourcePerformanceView ref="resourcePerformanceView" />
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.container {
  padding: 8px;
}
</style>
