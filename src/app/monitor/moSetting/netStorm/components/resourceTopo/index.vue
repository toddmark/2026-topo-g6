<template>
  <div class="topo-box">
    <div class="topo-tool-container">
      <Tool
        ref="tool"
        :showCreateLinkBtn="false"
        :readonly="readonly"
        @toolClick="handleToolClick"
      />
    </div>
    <div class="topo-container" @click="changeUnsaveTrue">
      <Topo
        ref="topo"
        :data="{
          edges: edgesToG6({
            edges: resourceLinks,
            nodes: resourceList,
          }),
          nodes: nodesToG6({ nodes: resourceList, vm: this }),
        }"
        :miniMapSwitch="false"
        :zoom="zoom"
        :translate="translate"
        :event="topoEvent()"
      />
    </div>

    <div class="loading" v-show="loading">
      <div class="loading-container">
        <div class="loading-icon">
          <hite-lottie :options="lottieOptions" />
        </div>
        <div class="loading-text">{{ loadingText }}</div>
      </div>
    </div>
    <PortListDialog ref="portListDialog" @confirm="changePort" />
    <AddResourceDialog
      v-if="addResourceDialogVisible"
      v-model="addResourceDialogVisible"
      :selected="selected"
      @confirm="addResource"
    />
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.topo-box {
  height: 460px;
  display: flex;
  flex-direction: column;
  position: relative;
  .topo-container {
    border: 1px solid var(--basic-border-color);
    flex: 1;
    overflow: hidden;
  }
  .loading {
    position: absolute;
    z-index: 999;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background: rgba(#e5e5e5, 0.5);
    &-container {
      position: absolute;
      left: 50%;
      top: 50%;
      margin-left: -150px;
      margin-top: -70px;
      width: 300px;
      height: 140px;
      background: #fff;
      border-radius: 8px;
    }
    &-icon {
      width: 100%;
      height: 90px;
    }
    &-text {
      text-align: center;
    }
  }
}
</style>
