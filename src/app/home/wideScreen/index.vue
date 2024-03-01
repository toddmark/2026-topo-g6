<template>
  <div class="widescreen-container" ref="container" :style="{width:containerWidth+'px',height:containerHeight+'px','margin-left':containerMarginLeft+'px'}">
    <div class="real-widescreen-container" ref="realContainer" :style="{transform:'scale('+containerScale+')'}">
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>

.widescreen-container {

}

.real-widescreen-container {
  width: 1920px;
  height: 1080px;
  position: absolute;
  background: url('/static/images/wideScreen/bg@2.png') no-repeat;
  background-size: 100% auto;
  transform-origin: 0 0;
}


</style>
