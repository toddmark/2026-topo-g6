<template>
  <div class="link-container" :data-seq="link.seq">
    <hite-lottie v-if="link.jsonData" :options="{jsonData:link.jsonData}" />
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.link-container {
  position: absolute;
  width: 800px;
  height: 500px;
}
</style>
