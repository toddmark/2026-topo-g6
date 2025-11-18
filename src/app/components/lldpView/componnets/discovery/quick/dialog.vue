<template>
  <hite-dialog :title="'自动发现'" :visible="visible" width="1200px" top="10vh" :showClose="false">
    <div class="dialog-tabs" v-if="viewSwitch === 'quick'">
      <discover-form ref="discoverForm" :plan="params" :disableMap="disableMap" :hideMap="hideMap" :topoLabel="topoLabel"/>
    </div>
    <div class="dialog-record-detail" v-else>
      <discovery-record-detail
        :discoveryDetailId="discoveryDetailId"
        @recordStatus="recordStatusChange"
        :topoLabel="topoLabel"
        :topoName="topoName"
        :disableMap="disableMap"
        :hideMap="hideMap"
        mode="component"
        :paramsDlgDisabled="false"
        ref="discoveryRecordDetail">
      </discovery-record-detail>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" v-if="viewSwitch === 'quick' || (viewSwitch === 'record' && (recordStatus === 'interrupted' || recordStatus === 'succeed' || recordStatus === 'succeed_limit'))" @click="close()">关闭</hite-button>
      <hite-button @click="start" v-if="viewSwitch === 'quick'">开始发现</hite-button>
      <hite-button @click="stop" v-if="viewSwitch === 'record' && (recordStatus == 'processing' || recordStatus == 'wait')">终止发现</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./dialog.js">
</script>

<style lang="scss" scoped>
.dialog-record-detail {
  height: 700px;
}
</style>
