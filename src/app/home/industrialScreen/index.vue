<template>
  <div class="industrial-screen-container" ref="container"
       :style="{width:'100%',height:containerHeight+'px','padding-left':containerMarginLeft+'px','padding-right':containerMarginLeft+'px'}">
    <div class="real-industrial-screen-container" ref="realContainer"
         :style="{transform:'scaleX('+containerScaleX+') scaleY('+containerScaleY+')'}">
      <span class="industrial-screen-title" :data-text="config.title">{{ config.title }}</span>
      <span class="industrial-screen-sub-title">{{ config.subTitle }}</span>
      <span class="industrial-screen-date">{{ date }}</span>

      <div class="industrial-screen-bottom-image">
      </div>
      <div class="industrial-screen-top-image2">
      </div>
      <div class="industrial-screen-top-image">
        <hite-lottie :options="imageJson.topImage"/>
      </div>
      <div class="industrial-screen-mid-top-image">
        <hite-lottie :options="imageJson.midTopImage"/>
      </div>
      <div class="industrial-screen-mid-left-image">
        <hite-lottie :options="imageJson.midLeftImage"/>
      </div>
      <div class="industrial-screen-mid-right-image">
        <hite-lottie :options="imageJson.midRightImage"/>
      </div>

      <div class="industrial-screen-resource-count">
        <industrial-screen-resource-count :tab-change-seconds="config.tabChangeSeconds.resourceCount"/>
      </div>
      <div class="industrial-screen-network-top5">
        <industrial-screen-performance-top5 :tab-change-seconds="config.tabChangeSeconds.networkTop5" :config="{
          title:'网络设备性能TOP5',
          resourceClass: 'network',
          leftIndicator: {
            name: 'cpu',
            label: 'CPU',
            item: 'usage'
          },
          rightIndicator: {
            name: 'memory',
            label: '内存',
            item: 'usage'
          }
        }"/>
      </div>
      <div class="industrial-screen-host-top5">
        <industrial-screen-performance-top5 :tab-change-seconds="config.tabChangeSeconds.hostTop5" :config="{
          title:'服务器设备性能TOP5',
          resourceClass: 'host',
          leftIndicator: {
            name: 'host_cpus',
            label: 'CPU',
            item: 'usage'
          },
          rightIndicator: {
            name: 'host_memory',
            label: '内存',
            item: 'usage'
          }
        }"/>
      </div>
      <div class="industrial-screen-link-top10">
        <industrial-screen-performance2-top10 :data-change-seconds="config.tabChangeSeconds.linkTop10" :config="{
          title:'链路质量TOP10',
          resourceClass: 'Link',
          indicators:[
            {
              name: 'link_status',
              label: '总流量',
              item: 'octets'
            },
            {
              name: 'link_status',
              label: '总丢包数',
              item: 'discards'
            },
            {
              name: 'link_status',
              label: '总错包数',
              item: 'errors'
            }
          ]
        }"/>
      </div>
      <div class="industrial-screen-alarm">
        <industrial-screen-alarm :data-refresh-seconds="config.tabChangeSeconds.currentAlarmRefresh" :data-change-seconds="config.tabChangeSeconds.currentAlarmChange" />
      </div>
      <div class="industrial-screen-health">
        <industrial-screen-health :tab-change-seconds="config.tabChangeSeconds.health" />
      </div>
      <div class="industrial-screen-alarm-d7">
        <industrial-screen-alarm7d :data-refresh-seconds="config.tabChangeSeconds.alarm7d"/>
      </div>

      <div class="industrial-screen-topo-container">
        <industrial-screen-topo :config="config.topoConfig" :topo-change-seconds="config.tabChangeSeconds.topo" />
      </div>
      <hite-beeper type="timer" timeout="1" @beep="updateDate"></hite-beeper>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>

.industrial-screen-container {
  background: linear-gradient(180deg, #0D0C1A 0%, #0C0C19 59%, #14243D 100%);
}

.real-industrial-screen-container {
  position: absolute;
  width: 1920px;
  height: 1080px;
  background: url('/static/images/industrialScreen/bg@2.png') no-repeat;
  background-size: 100% auto;
  transform-origin: 0 0;

  .industrial-screen-title {
    position: absolute;
    left: 744px;
    top: 25px;
    width: 432px;
    height: 44px;
    font-weight: 600;
    font-size: 36px;
    line-height: 44px;
    text-align: center;
    font-style: normal;
    text-transform: none;
    background: linear-gradient(180deg, #FFFFFF 0%, #DBF9FF 65%, #48DEFF 100%);
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;

    &::before {
      content: attr(data-text);
      position: absolute;
      z-index: -1;
      text-shadow: 0 4px 4px rgba(0, 0, 0, 0.25), 0 0 4px rgba(255, 255, 255, 0.48);
    }
  }

  .industrial-screen-sub-title {
    position: absolute;
    left: 904px;
    top: 156px;
    width: 112px;
    height: 24px;
    font-weight: 600;
    font-size: 16px;
    color: #FFFFFF;
    line-height: 24px;
    text-align: center;
    font-style: normal;
    text-transform: none;
  }

  .industrial-screen-date {
    position: absolute;
    left: 1518px;
    top: 33px;
    height: 22px;
    font-weight: 400;
    font-size: 14px;
    color: #FFFFFF;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    text-transform: none;
  }

  .industrial-screen-top-image{
    position: absolute;
    width: 1920px;
    height: 120px;
    background-image: url("/static/images/industrialScreen/title_bg.png");
  }

  .industrial-screen-top-image2{
    position: absolute;
    width: 1920px;
    height: 120px;
    background-image: url("/static/images/industrialScreen/title_bg2.png");
  }

  .industrial-screen-bottom-image{
    position: absolute;
    width: 1920px;
    height: 500px;
    bottom: 0;
    background-image: url("/static/images/industrialScreen/bottom_bg.png");
  }

  .industrial-screen-mid-top-image {
    position: absolute;
    left: 574px;
    top: 107px;
    width: 762px;
    height: 80px;
  }

  .industrial-screen-mid-left-image {
    position: absolute;
    left: 475px;
    top: 224px;
    width: 120px;
    height: 400px;
  }

  .industrial-screen-mid-right-image {
    position: absolute;
    left: 1310px; //应为1330，但是底图不是绝对对称的，为了视觉效果左移了20px
    top: 224px;
    width: 120px;
    height: 400px;
  }

  .industrial-screen-resource-count {
    position: absolute;
    left: 22px;
    top: 114px;
    width: 480px;
    height: 300px;
  }

  .industrial-screen-network-top5 {
    position: absolute;
    left: 22px;
    top: 422px;
    width: 480px;
    height: 300px;
  }

  .industrial-screen-host-top5 {
    position: absolute;
    left: 22px;
    top: 730px;
    width: 480px;
    height: 300px;
  }

  .industrial-screen-link-top10 {
    position: absolute;
    left: 512px;
    top: 730px;
    width: 897px;
    height: 300px;
  }

  .industrial-screen-alarm {
    position: absolute;
    left: 1419px;
    top: 114px;
    width: 480px;
    height: 300px;
  }

  .industrial-screen-health {
    position: absolute;
    left: 1419px;
    top: 422px;
    width: 480px;
    height: 300px;
  }

  .industrial-screen-alarm-d7 {
    position: absolute;
    left: 1419px;
    top: 730px;
    width: 480px;
    height: 300px;
  }

  .industrial-screen-topo-container {
    position: absolute;
    width: 800px;
    height:500px;
    top:200px;
    left:560px;
  }

}
</style>
