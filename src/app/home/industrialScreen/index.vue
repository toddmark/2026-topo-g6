<template>
  <div class="industrial-screen-container" ref="container" :style="{width:containerWidth+'px',height:containerHeight+'px','margin-left':containerMarginLeft+'px'}">
    <div class="real-industrial-screen-container" ref="realContainer" :style="{transform:'scaleX('+containerScaleX+') scaleY('+containerScaleY+')'}">
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>

.industrial-screen-container {

}

.real-industrial-screen-container {
  width: 1920px;
  height: 1080px;
  position: absolute;
  background: url('/static/images/industrialScreen/bg@2.png') no-repeat;
  background-size: 100% auto;
  transform-origin: 0 0;
}


</style>
