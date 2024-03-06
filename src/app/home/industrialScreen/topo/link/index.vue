<template>
  <div class="link-container">
    <hite-lottie :options="{jsonData:link.jsonData}" />
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.link-container {
  position: absolute;
  width: 500px;
  height:400px;
  top:30px;
  left:125px;
}
</style>
