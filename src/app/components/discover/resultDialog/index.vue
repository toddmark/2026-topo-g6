<template>
  <hite-dialog
    class="common-dialog"
    :title="title"
    :visible="visible"
    width="1200px"
    height="80%"
    top="10vh"
    :showClose="false"
  >
    <div class="wrapper">
      <main class="content" style="padding: 12px 1px 1px 1px">
        <discovery-record-detail
          :discoveryDetailId="id"
          @recordStatus="recordStatusChange"
          :disableMap="disableMap"
          :hideMap="hideMap"
          mode="component"
          :paramsDlgDisabled="paramsDlgDisabled"
          ref="discoveryRecordDetail"
        >
        </discovery-record-detail>
      </main>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button
        type="default"
        v-if="['interrupted', 'succeed', 'succeed_limit', 'failed'].includes(recordStatus)"
        @click="close"
      >
        关闭
      </hite-button>
      <hite-button
        v-if="['processing', 'wait'].includes(recordStatus)"
        @click="stop"
      >
        终止发现
      </hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.wrapper {
  padding: 2px 12px 2px 12px;
  height: 700px;
  overflow: auto;
  .content {
    height: 100%;
  }
}
</style>
