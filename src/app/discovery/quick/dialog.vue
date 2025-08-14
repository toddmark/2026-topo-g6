<template>
  <el-dialog
    class="common-dialog"
    :title="title"
    :visible="visible"
    width="1000px"
    height="80%"
    top="10vh"
    :close-on-click-modal="false"
    @close="close"
  >
    <div class="wrapper">
      <main class="content" style="padding: 12px 1px 1px 1px">
        <discover-form
          ref="discoverForm"
          :plan="params"
          :hideMap="hideMap"
          :disableMap="disableItems"
          @method-change="onMethodChange"
        ></discover-form>
      </main>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close()">取消</hite-button>
      <hite-button @click="start">开始发现</hite-button>
    </div>
  </el-dialog>
</template>
<script src="./dialog.js"></script>
<style lang="scss" scoped>
.wrapper {
  padding: 2px 12px 2px 12px;
  max-height: 700px;
  overflow: auto;
}
</style>
