<template>
  <industrial-screen-base-panel :title="config.title" :tabs="tabs" :tab-change-seconds="config.tabChangeSeconds"
                                @applyTabChange="onApplyTabChange" ref="basePanel">
    <div class="health-container">
      <hite-lottie :options="bgImage" class="health-bg-image"/>
      <div class="health-device-bg"></div>
      <img class="health-device-image" v-if="isReady" :src="'/static/images/industrialScreen/'+this.config.resourceClass[this.currentIndex].name+ '.svg'" />
      <span class="health-device-label" v-if="isReady">{{this.config.resourceClass[this.currentIndex].label}}</span>
      <span class="health-normal-count" v-if="isReady">{{this.healthDataList[this.currentIndex].normal}}</span>
      <span class="health-warning-count" v-if="isReady">{{this.healthDataList[this.currentIndex].warning}}</span>
      <span class="health-critical-count" v-if="isReady">{{this.healthDataList[this.currentIndex].critical}}</span>
      <span class="health-unknown-count" v-if="isReady">{{this.healthDataList[this.currentIndex].unknown}}</span>
      <span class="health-offline-count" v-if="isReady">{{this.healthDataList[this.currentIndex].offline}}</span>
    </div>
  </industrial-screen-base-panel>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.health-container{
  position: absolute;
  width: 480px;
  height: 255px;

  font-weight: 400;
  font-size: 14px;
  color: #FFFFFF;
  line-height: 22px;
  text-align: left;
  font-style: normal;
  text-transform: none;

  .health-bg-image {
    position: absolute;
    width: 480px;
    height: 255px;
  }

  .health-device-bg{
    position: absolute;
    width: 208px;
    height: 208px;
    top: -22px;
    left: 0;
    background-image: url(/static/images/industrialScreen/health_bg.png);
    background-size: 100% 100%;
  }

  .health-device-image{
    position: absolute;
    width: 64px;
    height: 64px;
    top: 60px;
    left: 72px;
  }

  .health-device-label{
    position: absolute;
    width: 100px;
    top: 190px;
    left: 50px;
    text-align: center;
  }

  .health-normal-count{
    position: absolute;
    top: 25px;
    left: 370px;
  }

  .health-warning-count{
    position: absolute;
    top: 68px;
    left: 370px;
  }

  .health-critical-count{
    position: absolute;
    top: 111px;
    left: 370px;
  }

  .health-unknown-count{
    position: absolute;
    top: 154px;
    left: 370px;
  }

  .health-offline-count{
    position: absolute;
    top: 197px;
    left: 370px;
  }
}
</style>
