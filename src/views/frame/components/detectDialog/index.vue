<template>
  <hite-dialog
    title="提醒"
    class="common-dialog detect-dialog"
    width="560px"
    :visible="true"
    @close="close"
  >
    <div class="dialog-wrapper">
      <div v-if="showAudioContent" class="item audio-container">
        <div class="title">声音提示无法正常工作：</div>
        <div class="content">
          当前浏览器设置未启用多媒体声音自动播放，影响网管系统声音告警能力，若需要网管系统支持声音告警方式，请启用浏览器相关设置。<span
            v-if="ifHasKnowledgeMenu"
            class="link-to-kb"
            @click="toKbAudioPage"
            >开启方法</span
          >
        </div>
      </div>
      <div v-if="showNoticeContent" class="item notice-container">
        <div class="title">操作系统提示无法正常工作：</div>
        <div class="content">
          当前操作系统未开启通知中心，影响网管系统提示告警能力，若需要网管系统支持操作系统桌面通知方式，请启用桌面通知设置。<span
            v-if="ifHasKnowledgeMenu"
            class="link-to-kb"
            @click="toKbNoticePage"
            >开启方法</span
          >
        </div>
      </div>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button style="min-width: 72px !important" @click="close"
        >我知道了</hite-button
      >
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.detect-dialog {
  .dialog-wrapper {
    font-size: 14px;
    color: var(--basic-font-color);
    padding: 16px;
    line-height: 22px;
    .item {
      margin-top: 8px;
      &:first-child {
        margin-top: 0;
      }
    }
    .link-to-kb {
      color: #39adff;
      cursor: pointer;
    }

    .title {
      font-weight: 600;
      text-indent: 8px;
    }

    .content {
      margin-top: 4px;
      background: var(--select-el-tag_bg);
      border-radius: 4px;
      padding: 8px;
    }
  }
}
</style>
