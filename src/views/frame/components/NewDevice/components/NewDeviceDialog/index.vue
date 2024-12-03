<template>
  <div>
    <hite-dialog
      class="common-dialog"
      title="新设备发现"
      :visible="visible"
      top="5vh"
      width="1275px"
      height="80%"
      @close="close"
    >
      <div
        class="dialog-container"
        v-hite-loading-progress="progressingCfg.loading"
        :element-loading-text="progressingCfg.text"
        :element-loading-progress-attrs="
          JSON.stringify(progressingCfg.progress)
        "
        :element-loading-text-dot="progressingCfg.textDot"
        element-loading-border="true"
      >
        <div class="dialog-wrapper rule-select" v-loading="loading">
          <div class="dialog-table">
            <hite-main-table
              ref="newDeviceTable"
              :config="tableConfig"
              :page="page"
              :immediate="false"
              @load="loadPage"
            >
              <template #headers>
                <hite-button @click="batchAdd">入库</hite-button>
                <hite-button @click="batchDel">删除</hite-button>
                <hite-button @click="batchIgnore">隐藏</hite-button>
              </template>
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
      </div>
      <div
        slot="footer"
        class="dialog-footer"
        v-loading="loading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button @click="close">关闭</hite-button>
      </div>
    </hite-dialog>

    <SelectTopoDialog
      v-if="selectTopoDialogCfg.visible"
      :visible="selectTopoDialogCfg.visible"
      :selection="selectTopoDialogCfg.selection"
      @close="closeSelectTopoDialog"
      @confirm="addDevice"
    ></SelectTopoDialog>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>
