<template>
  <div class="topo-container" v-if="isReady">
    <industrial-screen-topo-link :link="link" v-for="link in links" :key="'link_'+link.seq" />
    <industrial-screen-topo-node :node="node" v-for="node in nodes" :key="'node_'+node.seq" />
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.topo-container {
  position: absolute;
  width: 800px;
  height:500px;
}
</style>
