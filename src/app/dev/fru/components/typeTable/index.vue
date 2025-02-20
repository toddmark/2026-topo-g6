<template>
  <div class="type-table">
    <hite-main-table
      v-model="tableConfig"
      ref="table"
      :page="page"
      @load="loadPage"
    >
      <template #headers>
        <hite-button key="add" @click="add">新增</hite-button>
        <hite-button key="delete" @click="batchDelete">删除</hite-button>
      </template>
      <template v-slot:row="scope">
        <template v-if="scope.column.name == 'fruType'">
          <hite-cell-tooltip
            :value="scope.row.fruType"
            is-link
            use-default-slot
            @click="() => look(scope.row)"
          >
            <hite-enum :value="scope.row.fruType" :enum="fru_type_enum" />
          </hite-cell-tooltip>
        </template>
      </template>
    </hite-main-table>

    <type-dialog
      v-if="typeDialogCfg.visible"
      :visible="typeDialogCfg.visible"
      :data="typeDialogCfg.data"
      :title="typeDialogCfg.title"
      :disabled="typeDialogCfg.disabled"
      @success="typeDialogSuccess"
      @close="closeTypeDialog"
    />

    <hite-beeper
      type="websocket"
      topics="fru_type_change"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.type-table {
  padding: 8px 8px 0;
  height: 100%;
}
</style>
