<template>
  <hite-dialog
    class="common-dialog send-script-dialog"
    :visible.sync="dialog.visible"
    title="配置恢复"
    width="1300px"
    top="9vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <div class="step-container">
        <el-steps :active="activeStep" finish-status="success" align-center>
          <el-step
            v-for="step in steps"
            :key="step.key"
            :title="step.title"
          ></el-step>
        </el-steps>
      </div>
      <div v-if="activeStep === 1" class="tip-container">
        <hite-tip>
          仅支持将配置直接恢复到运行配置或当前配置，不支持恢复到启动配置
        </hite-tip>
      </div>
      <div v-else-if="activeStep === 2" class="tip-container">
        <hite-tip>
          开始恢复配置之前，系统强制备份当前启动配置和运行配置，若备份失败或备份为空的资源，则其配置恢复下发直接跳过。
        </hite-tip>
      </div>
      <div class="content-container">
        <select-resource
          v-if="activeStep === 0"
          :data="steps[activeStep].data"
          @next="next"
        />
        <upload-file
          v-else-if="activeStep === 1"
          :data="steps[activeStep].data"
          @prev="prev"
          @next="next"
        />
        <exec-restore
          v-else-if="activeStep === 2"
          :data="steps[activeStep].data"
          @prev="prev"
          @next="next"
        ></exec-restore>
        <restore-result
          v-else-if="activeStep === 3"
          :data="steps[activeStep].data"
          @prev="prev"
          @next="next"
        ></restore-result>
      </div>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  border-radius: 8px;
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

  .step-container {
    background: var(--discoveryRecord-detail-progress-outer-bg);
    padding: 12px 0;
    ::v-deep {
      .el-step__title {
        font-size: 14px;
      }
    }
  }

  .tip-container {
    padding: 8px 16px;
  }
}

.send-script-dialog {
  ::v-deep {
    .el-dialog__body {
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
      overflow: hidden;
    }
  }
}
::v-deep {
  .el-step__head.is-success {
    .el-step__line {
      background-color: #39adff;
    }
  }
  .el-step__head.is-success,
  .el-step__head.is-process {
    color: #39adff;
    border-color: #39adff;
  }
  .el-step__title.is-success,
  .el-step__title.is-process {
    color: #39adff;
  }
}
</style>
