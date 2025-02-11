<template>
  <hite-dialog
    title="画面播放"
    :visible="visible"
    width="900px"
    top="7vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <video
        ref="videoElement"
        muted
        controls
        autoplay
        controlslist="noplaybackrate"
        width="100%"
      ></video>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  min-height: 400px;
  font-size: 0;
}
video {
  appearance: none;
  controls: none;
}
</style>
