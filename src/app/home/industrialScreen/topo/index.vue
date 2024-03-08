<template>
  <div class="topo-container">
    <el-carousel ref="carousel" height="560px" direction="horizontal" :autoplay="true" :interval="config.tabChangeSeconds*1000" arrow="never" :loop="true">
      <el-carousel-item v-for="topo in topos" :key="topo.seq">
        <div class="topo-title">{{topo.title}}</div>
        <div class="topo-data">
          <industrial-screen-topo-link :link="link" v-for="link in topo.links" :key="'link_'+link.seq" />
          <industrial-screen-topo-node :node="node" v-for="node in topo.nodes" :key="'node_'+node.seq" />
        </div>
      </el-carousel-item>
    </el-carousel>
    <hite-beeper type="timer" :timeout="config.dataRefreshSeconds" @beep="loadData"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.topo-container {
  position: absolute;
  width: 800px;
  height:500px;
  left:-12px;

  .topo-title {
    position: absolute;
    left: 332px;
    top: 15px;
    width: 160px;
    height: 24px;
    font-weight: 600;
    font-size: 16px;
    color: #FFFFFF;
    line-height: 24px;
    text-align: center;
    font-style: normal;
    text-transform: none;
  }

  .topo-data {
    position: absolute;
    width: 800px;
    height:500px;
    top:60px;
    left:12px;
  }
}
</style>
