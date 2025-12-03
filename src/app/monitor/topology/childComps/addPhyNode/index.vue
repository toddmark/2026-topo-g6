<template>
  <div>
    <hite-dialog
      title="资源"
      :visible.sync="visible"
      width="70%"
      top="10vh"
      @close="visible = false"
    >
      <div class="dialog-wrapper" v-loading="loading">
        <hite-main-table
          class="addphynode-table"
          v-if="visible && tableConfig"
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="queryList"
        >
          <template v-slot:row="data">
            <hite-enum
              v-if="data.column.name === 'monitorState'"
              :class="getMonitorStateColor(data.row.monitorState)"
              :value="data.row.monitorState"
              :enum="data.column.enum"
            ></hite-enum>
            <hite-enum
              v-if="data.column.name === 'workingState'"
              :class="getWorkingStateColor(data.row.workingState)"
              :value="data.row.workingState"
              :enum="data.column.enum"
            ></hite-enum>
          </template>
        </hite-main-table>
      </div>
      <div
        slot="footer"
        class="dialog-footer"
        v-loading="loading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button type="default" @click="visible = false">取消</hite-button>
        <hite-button @click="confirm">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js"></script>
<style lang="scss" scoped>
.addphynode-table {
  padding-top: 10px;
  padding-left: 15px;
  padding-right: 15px;
}
.dialog-wrapper {
  min-height: 300px;
}
</style>
