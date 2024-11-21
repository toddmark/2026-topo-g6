<template>
  <div>
    <hite-dialog
      class="common-dialog"
      title="新设备发现"
      :visible="visible"
      top="9vh"
      width="1275px"
      height="80%"
      @close="close"
    >
      <div class="dialog-wrapper rule-select">
        <div class="dialog-table">
          <hite-main-table
            ref="newDeviceTable"
            :config="tableConfig"
            :page="page"
            :searchBar="false"
            :immediate="false"
            @load="loadPage"
          >
            <template v-slot:row="data">
              <alarm-label
                v-if="data.column.name === 'level'"
                :value="data.row.level"
              />
              <hite-checkbox
                v-if="data.column.name == 'manualRecover'"
                v-model="data.row.manualRecover"
                disabled
              ></hite-checkbox>
              <template v-if="data.column.name == 'indicator'">
                <span v-if="data.row.indicator">
                  {{ data.row.indicator.label }}
                </span>
              </template>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="close">关闭</hite-button>
      </div>
    </hite-dialog>

    <AddToLibDialog
      v-if="addToLibDialogCfg.visible"
      :visible="addToLibDialogCfg.visible"
      :id="addToLibDialogCfg.id"
      @close="closeAddToLibDialog"
    ></AddToLibDialog>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>
