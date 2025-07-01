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
          v-if="data.column.name === 'monitorState'"
          :class="getOnlineStatusClassName(data.row.monitorState)"
          :value="__translateByEnum('monitor_state', data.row.monitorState)"
        />

        <hite-enum
          v-if="data.column.name === 'workingState'"
          :class="getWorkingStateColor(data.row.workingState)"
          :value="data.row.workingState"
          :enum="data.column.enum"
        ></hite-enum>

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
