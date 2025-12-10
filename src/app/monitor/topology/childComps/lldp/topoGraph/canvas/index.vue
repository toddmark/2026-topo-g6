<template>
  <!-- 拓扑图展示区域 -->
  <div ref="graphContainer" class="graph-container">
    <!-- 拓扑图内容将在这里渲染 -->
    <div class="graph-placeholder" id="lldpGraph"></div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.graph-container {
  width: 100%;
  height: 600px;
  flex: 1;
  overflow: hidden;
  position: relative;

  .graph-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #999;
    font-size: 18px;
    background-color: var(--basic-bg-color);
  }
  ::v-deep {
    .lldp-topo-tools-minimap {
      position: absolute;
      bottom: 10px;
      right: 10px;
      border: 1px solid #e2e2e2;
      background: var(--basic-bg-color);
      display: none;
    }
  }
}
</style>
