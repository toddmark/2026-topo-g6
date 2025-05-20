<template>
  <div class="content-table">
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
        <template v-if="scope.column.name == 'propertyExpression'">
          <hite-cell-tooltip
            :value="scope.row.propertyExpression"
            is-link
            use-default-slot
            @click="() => look(scope.row)"
          >
            <hite-enum
              :value="scope.row.propertyExpression"
              :enum="fru_type_enum"
            />
          </hite-cell-tooltip>
        </template>
      </template>
    </hite-main-table>

    <content-dialog
      v-if="contentDialogCfg.visible"
      :fruType="fruType"
      :visible="contentDialogCfg.visible"
      :data="contentDialogCfg.data"
      :title="contentDialogCfg.title"
      :disabled="contentDialogCfg.disabled"
      @success="typeDialogSuccess"
      @close="closeTypeDialog"
    />

    <hite-beeper
      type="websocket"
      topics="fru_content_change"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.content-table {
  padding: 8px 8px 0;
  height: 100%;
}
</style>
