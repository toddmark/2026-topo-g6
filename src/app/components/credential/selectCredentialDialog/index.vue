<template>
  <hite-dialog
    title="选择访问凭据"
    :visible="visible"
    width="1000px"
    height="80%"
    @close="close"
  >
    <div class="dialog-wrapper">
      <hite-main-table
        ref="table"
        v-model="tableConfig"
        :page="page"
        @load="loadPage"
      >
        <template v-slot:row="data">
          <template v-if="data.column.name == 'conditions'">
            <hite-tooltip
              effect="dark"
              :content="displayConditions({ row: data.row })"
              placement="top"
            >
              <span
                style="
                  display: inline-block;
                  width: 100%;
                  overflow: hidden;
                  white-space: nowrap;
                  text-overflow: ellipsis;
                  vertical-align: middle;
                "
              >
                <span
                  v-if="data.row.conditions && data.row.conditions.length > 0"
                  >{{ displayConditions({ row: data.row }) }}</span
                >
                <span v-else>--</span></span
              >
            </hite-tooltip>
          </template>
        </template>
      </hite-main-table>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button key="close" type="default" @click="close">取消</hite-button>
      <hite-button key="confirm" @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px;
}
</style>
