<template>
  <hite-dialog
    class="common-dialog exec-dialog"
    :visible.sync="dialog.visible"
    :title="dialog.title"
    width="1300px"
    top="9vh"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="dialog.loading">
      <div v-if="ifShowProgress" class="progress-container">
        <hite-progress
          :stroke-width="4"
          :percentage="progressData.percentage"
        ></hite-progress>
      </div>
      <div v-if="dialog.showBtn" class="btns">
        <hite-button
          v-if="ifIdle"
          key="exec"
          :loading="btnLoading"
          @click="exec"
          >执行</hite-button
        >
        <hite-button v-else key="pause" :loading="btnLoading" @click="pause"
          >终止</hite-button
        >
      </div>
      <div class="dialog-table">
        <task-resource-table
          v-model="dialog.resourceList"
          ref="taskResourceTable"
          :maxHeight="600"
          :showBtns="false"
          :showHeaderCheckbox="false"
          :ifShowSelection="dialog.showSelection"
          :disabled="true"
          @selection-change="handleSelectionChange"
        />
      </div>
    </div>

    <hite-beeper
      v-if="ifShowProgress"
      type="timer"
      :timeout="5"
      @beep="fetchResult"
    ></hite-beeper>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  .progress-container {
    padding: 8px 16px 0;
  }
  .btns {
    padding: 8px 16px 0;
    .el-button {
      height: 30px;
      min-width: 60px !important;
      font-size: 14px;
    }
  }
  padding-bottom: 16px;
}

.exec-dialog {
  ::v-deep {
    .el-dialog__body {
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
      .dialog-table {
        padding: 8px 16px 0;
      }
    }
  }
}
</style>
