<template>
  <div class="topo" ref="rootDom">
    <div
      v-hite-keep-size
      :id="id"
      class="topo-canvas-container"
      ref="topoDom"
    ></div>
    <div
      v-if="miniMapSwitch"
      v-show="ifShowMinimap"
      id="minimap"
      class="minimap"
      ref="minimapDom"
    ></div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.topo {
  height: 100%;
  font-size: 0;
  overflow: hidden;
  position: relative;
  .topo-canvas-container {
    height: 100%;
    background-color: var(--basic-bg-color);
  }
  .minimap {
    position: absolute;
    right: 8px;
    bottom: 8px;
    border: 1px solid #e2e2e2;
    background: var(--basic-bg-color);
  }
}
</style>
