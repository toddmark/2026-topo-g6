<template>
  <fragment>
    <hite-dialog
      class="common-dialog scan-dialog"
      :visible="visible"
      title="手动扫描进度"
      width="800px"
      top="9vh"
      @close="close"
    >
      <div class="dialog-wrapper">
        <div class="dialog-content">
          <p class="dialog-content-title">{{ title }}</p>
          <hite-progress
            class="dialog-content-value"
            :stroke-width="22"
            :percentage="percentage"
            :showAnimation="false"
          ></hite-progress>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button type="default" @click="close">关闭</hite-button>
      </span>
    </hite-dialog>
    <hite-beeper
      type="websocket"
      :topics="topics"
      @beep="handleBeeping"
    ></hite-beeper>
  </fragment>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
::v-deep {
  .dialog-wrapper {
    .dialog-content {
      padding: 28px 90px 35px;
      &-title {
        font-weight: 400;
        font-size: 14px;
        height: 22px;
        line-height: 22px;
        color: var(--basic-font-color);
        text-align: center;
      }
      &-value {
        margin-top: 6px;
      }
    }
  }
}
</style>
