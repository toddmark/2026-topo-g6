<template>
  <div class="topo-container">
    <div class="topo-title">{{ config.topos.title }}</div>
    <div class="topo-data">
      <industrial-screen-topo-link
        :link="link"
        v-for="link in topoData.links"
        :key="'link_' + link.seq"
      />
      <industrial-screen-topo-node
        :node="node"
        v-for="node in topoData.nodes"
        :key="'node_' + node.seq"
      />
    </div>
    <hite-beeper
      type="websocket"
      topics="alarm_change"
      @beep="tryLoadData"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.topo-container {
  position: absolute;
  width: 800px;
  height: 500px;
  left: -8px;

  .topo-title {
    position: absolute;
    left: 12px;
    top: 15px;
    width: 100%;
    height: 24px;
    font-weight: 600;
    font-size: 16px;
    color: #ffffff;
    line-height: 24px;
    text-align: center;
    font-style: normal;
    text-transform: none;
  }

  .topo-data {
    position: absolute;
    width: 800px;
    height: 500px;
    top: 30px;
    left: 4px;
    transform: scale(1.2);
  }
}
</style>
