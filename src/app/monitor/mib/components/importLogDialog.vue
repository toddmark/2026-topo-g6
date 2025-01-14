<template>
  <hite-dialog title="导入日志" :visible.sync="dialogVisible" width="900px" @close="dialogVisible = false">
    <div class="dialog-wrapper log-wrapper">
      <hite-scroll-box is-scroll-bottom>
        <div
          class="import-log-message">
          <span style="font-size: 14px; text-align: left; line-height: 22px;">
            <span :class="['log-message-row', {'log-message-row-error': message.logType === 2, 'log-message-row-warning': message.logType === 1}]" 
              v-for="(message, index) in messages" :key="index">{{
              __formatTime(message.time) }}: {{ message.message }}<br /></span>
          </span>
          <div id="message_end" style="height: 1px;"></div>
        </div>
      </hite-scroll-box>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="dialogVisible = false">关闭</hite-button>
    </div>
  </hite-dialog>
</template>
<script>
  export default {
    name: 'importLogDialog',
    data() {
      return {
        dialogVisible: false,
        messages: [],
      }
    },
    mounted() {
    },
    methods: {
      openDialog(message) {
        this.messages = message
        this.dialogVisible = true  
      },
      closeDialog() {
        this.dialogVisible = false
      },
    }
  }
</script>

<style lang="scss">
  .log-wrapper {
    height: 60vh;
    min-height: 200px;
    .import-log-message {
      width: 100%; 
      padding-left:8px;
      padding-right: 8px;
      padding-top:8px;
      padding-bottom:8px;
      .log-message-row {
        font-size: 14px; 
        text-align: left; 
        line-height: 22px;
        word-break: normal;
        color: var(--basic-font-color);
        &.log-message-row-error {
          color: #f84040;
        }
        &.log-message-row-warning {
          color: #FF8A00;
        }
      }
    }
  }
</style>
