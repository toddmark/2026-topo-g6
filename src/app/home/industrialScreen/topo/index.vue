<template>
  <div class="topo-container">
    <el-carousel ref="carousel" height="500px" direction="horizontal" :autoplay="false" :interval="topoChangeSeconds*1000" arrow="never" :loop="true">
      <el-carousel-item v-for="topo in topos" :key="topo.seq">
        <industrial-screen-topo-link :link="link" v-for="link in topo.links" :key="'link_'+link.seq" />
        <industrial-screen-topo-node :node="node" v-for="node in topo.nodes" :key="'node_'+node.seq" />
      </el-carousel-item>
    </el-carousel>
    <hite-beeper type="timer" :timeout="topoChangeSeconds" @beep="loadData"></hite-beeper>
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
}
</style>
