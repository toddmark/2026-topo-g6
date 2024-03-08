<template>
  <div class="node-container" :style="'top:'+node.top+'px;left:'+node.left+'px'">
    <img :src="node.image" class="node-image" />
    <div class="node-label">
      <span class="node-ip">{{ node.ip }}</span>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.node-container {
  position: absolute;
  width: 82px;
  height: 74px;
  display: flex;
  flex-direction: column;

  .node-image {
    display: flex;
  }

  .node-label {
    display: flex;
    flex-direction: column;
    background-color: rgba(255, 235, 185, 0.4);
    height: 22px;
    width: 82px;

    .node-ip {
      height: 12px;
      overflow-wrap: break-word;
      color: rgba(255, 207, 85, 1);
      font-size: 10px;
      font-weight: 600;
      text-align: center;
      white-space: nowrap;
      line-height: 12px;
      margin: 5px 0 0 5px;
    }
  }


}
</style>
