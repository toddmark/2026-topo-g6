<template>
  <hite-dialog
    class="common-dialog send-script-dialog"
    :visible.sync="dialog.visible"
    title="脚本下发"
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
      <div v-if="[0].includes(activeStep)" class="tip-container">
        <hite-tip>
          必须存在备份任务的资源才可执行脚本下发，下一步时，备份任务为无的资源将自动剔除，可返回创建备份任务或后续再单独执行。
        </hite-tip>
      </div>
      <div v-else-if="[1, 2, 3].includes(activeStep)" class="tip-container">
        <hite-tip>
          脚本下发仅限于配置下发到运行配置和当前配置，不支持将下发脚本写入到启动配置，所以脚本中会屏蔽save、write、copy
          run start等指令
        </hite-tip>
      </div>
      <div class="content-container">
        <select-resource
          v-if="activeStep === 0"
          :data="steps[activeStep].data"
          @next="next"
        />
        <upload-script
          v-else-if="activeStep === 1"
          :data="steps[activeStep].data"
          @prev="prev"
          @next="next"
        />
        <validate-config
          v-else-if="activeStep === 2"
          :data="steps[activeStep].data"
          @prev="prev"
          @next="next"
        />
        <distribute-Script
          v-else-if="activeStep === 3"
          :data="steps[activeStep].data"
          @prev="prev"
          @next="next"
        ></distribute-Script>
        <distribute-result
          v-else-if="activeStep === 4"
          :data="steps[activeStep].data"
          @prev="prev"
          @next="next"
        ></distribute-result>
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
