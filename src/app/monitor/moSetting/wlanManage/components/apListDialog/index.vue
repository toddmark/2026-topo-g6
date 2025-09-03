<template>
  <hite-dialog
    :title="title"
    class="port-dialog common-dialog"
    :visible="visible"
    width="1000px"
    top="9vh"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <div class="dialog-table">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          :searchBar="false"
          @load="loadPage"
        >
          <template v-slot:row="data">
            <hite-cell-tooltip
              v-if="data.column.name === 'apName'"
              :value="data.row.apName"
              :is-link="data.id"
              @click="openResourceDialog({ row: data.row })"
            />

            <hite-cell-tooltip
              v-if="data.column.name === 'runState'"
              :class="getOnlineStatusClassName(data.row.runState)"
              :value="__translateByEnum('ap_status_type', data.row.runState)"
            />
          </template>
        </hite-main-table>
      </div>
    </div>
    <ResourcePerformanceView ref="resourcePerformanceView" />
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
::v-deep {
  .el-loading-mask,
  .el-dialog__body {
    border-radius: 0 0 8px 8px;
  }
}
.dialog-wrapper {
  padding-bottom: 10px;
}
</style>
