<template>
  <div class="container">
    <!-- -->
    <hite-main-table
      ref="table"
      v-model="tableConfig"
      :page="page"
      @load="loadPage"
    >
      <template v-slot:row="data">
        <hite-cell-tooltip
          v-if="data.column.name === 'label'"
          :value="data.row.label"
          is-link
          @click="openResourceDialog(data.row)"
        />

        <hite-cell-tooltip
          v-if="data.column.name === 'apNum'"
          :value="`${data.row.apNum}(在线:${data.row.onLineApNum})`"
          is-link
          @click="openApListDialog(data.row)"
        />

        <hite-cell-tooltip
          v-if="data.column.name === 'monitorState'"
          :class="getOnlineStatusClassName(data.row.monitorState)"
          :value="__translateByEnum('monitor_state', data.row.monitorState)"
        />

        <hite-cell-tooltip
          v-if="data.column.name === 'workingState'"
          :class="getWorkingStateColor(data.row.workingState)"
          :value="
            __translateByEnum('monitor_working_state', data.row.workingState)
          "
        />
      </template>
    </hite-main-table>

    <ResourcePerformanceView ref="resourcePerformanceView" />

    <ApListDialog
      v-if="apListDlgConfig.visible"
      :visible="apListDlgConfig.visible"
      :title="apListDlgConfig.title"
      :resourceId="apListDlgConfig.resourceId"
      @close="closeApListDialog"
    />
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.container {
  padding: 8px;
}
</style>
