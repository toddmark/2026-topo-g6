<template>
  <div
    :class="[
      'node-container',
      {
        'node-topo': node.type === 'topo',
      },
    ]"
    :style="'top:' + node.top + 'px;left:' + node.left + 'px'"
  >
    <div class="node-label-top" v-if="node.titlePosition === 'top'">
      {{ node.label }}
    </div>
    <img
      :src="node.image"
      :class="['node-image', { scaleUp: node.ip === '192.168.200.1' }]"
    />
    <div
      class="node-label"
      v-if="!node.titlePosition || node.titlePosition !== 'top'"
      v-html="node.label"
    >
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.node-container {
  position: absolute;
  width: 66px;
  height: 67px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;

  .node-image {
    width: 66px;
    height: 42px;

    &.scaleUp {
      width: 85px;
      height: 55px;
    }
  }

  .node-label,
  .node-label-top {
    position: relative;
    z-index: 1;
    height: 22px;
    overflow-wrap: break-word;
    color: #ffffff;
    font-size: 12px;
    text-align: center;
    white-space: nowrap;
    line-height: 14px;
    margin-top: -4px;
    &.node-label-top {
      margin-top: 0;
      margin-bottom: 2px;
    }
  }
  &.node-topo {
    width: 100px;
    height: 114px;
    .node-image {
      width: 100px;
      height: 90px;
    }
    .node-label,
    .node-label-top {
      margin-top: 2px;
      &.node-label-top {
        margin-top: 0;
        margin-bottom: 2px;
      }
    }
  }
}
</style>
