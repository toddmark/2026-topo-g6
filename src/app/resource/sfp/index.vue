<template>
  <div class="sfp container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button key="add" @click="toAddPage">新增</hite-button>
            <hite-button key="delete" @click="batchDel">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-beeper
      type="websocket"
      topics="sfp_model"
      @beep="refresh"
    ></hite-beeper>
    <copy-dialog
      v-if="copyDialogConfig.visible"
      :visible="copyDialogConfig.visible"
      :title="copyDialogConfig.title"
      :form="copyDialogConfig.form"
      @confirm="closeCopyDialog"
      @close="closeCopyDialog"
    />
    <instance-dialog
      v-if="instanceDialogConfig.visible"
      :visible="instanceDialogConfig.visible"
      :form="instanceDialogConfig.form"
      :title="instanceDialogConfig.title"
      @confirm="closeInstanceDialog"
      @close="closeInstanceDialog"
    ></instance-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped></style>
