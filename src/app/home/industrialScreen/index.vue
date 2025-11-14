<template>
  <div class="industrial-screen-container-wrapper liuzhuangmeikuang" ref="containerWrapper">
    <div class="industrial-screen-container" ref="container" :style="{
      width: '100%',
      height: containerHeight + 'px',
      'padding-left': containerMarginLeft + 'px',
      'padding-right': containerMarginLeft + 'px',
    }">
      <div :class="[
        'real-industrial-screen-container',
        {
          'real-industrial-screen-container-gt':
            config.topoGtConfig && config.topoGtConfig.active,
        },
        {
          'real-industrial-screen-container-fengJiaTa':
            config.topoFengJiaTaConfig && config.topoFengJiaTaConfig.active,
        },
      ]" ref="realContainer" :style="{
          transform:
            'scaleX(' + containerScaleX + ') scaleY(' + containerScaleY + ')',
        }" v-if="config" :key="refreshKey">

        <div class="header">
          <h1 class="title">
            {{ title }}
          </h1>
          <span title="工业大屏设置" class="set" @click="openSet"
            ><img src="@static/images/custom/zjm/config-btn.svg"
          /></span>
          <div class="header-bg">
            <hite-lottie :options="headerBgLottieOptions" />
          </div>
        </div>
        <!-- <span class="industrial-screen-date">{{ date }}</span> -->

        <div class="industrial-screen-bottom-image"></div>
        <div class="industrial-screen-top-image2"></div>
        <div class="industrial-screen-top-image">
          <!-- <hite-lottie :options="imageJson.topImage" /> -->
        </div>
        <div class="industrial-screen-mid-top-image">
          <!-- <hite-lottie :options="imageJson.midTopImage" /> -->
        </div>
        <div class="industrial-screen-mid-left-image" v-if="!config.topoGtConfig || !config.topoGtConfig.active">
          <!-- <hite-lottie :options="imageJson.midLeftImage" /> -->
        </div>
        <div class="industrial-screen-mid-right-image" v-if="!config.topoGtConfig || !config.topoGtConfig.active">
          <!-- <hite-lottie :options="imageJson.midRightImage" /> -->
        </div>

        <div class="container-panel-modify">
        <div class="industrial-screen-resource-count">
          <industrial-screen-resource-count class="remove-bg" :showTab="false" :config="config.resourceCountConfig" />
        </div>
        <div class="industrial-screen-network-top5">
          <industrial-screen-performance-top5 :config="config.networkTop5Config" />
        </div>
        <div class="industrial-screen-host-top5">
          <industrial-screen-performance-top5 :config="config.hostTop5Config" />
        </div>
        <div class="industrial-screen-link-top10">
          <industrial-screen-performance2-top10 :config="config.linkTop10Config" />
        </div>
        <div class="industrial-screen-alarm">
          <industrial-screen-alarm class="remove-bg" :showTab="false" :config="config.currentAlarmConfig" />
        </div>
        <div class="industrial-screen-health">
          <industrial-screen-health :config="config.healthConfig" />
        </div>
        <div class="industrial-screen-alarm-d7">
          <industrial-screen-alarm7d :config="config.alarm7dConfig" />
        </div>

        <div :class="[
          'industrial-screen-topo-container',
          ,
          {
            'industrial-screen-topo-container-gt':
              config.topoGtConfig && config.topoGtConfig.active,
          },
        ]">
          <OverviewEarth v-if="centerData" :form="centerData[0]" />
        </div>
        </div>
        <hite-beeper type="timer" :timeout="1" @beep="updateDate"></hite-beeper>
        <hite-beeper v-if="config" type="timer" :timeout="config.pageRefreshSeconds"
          @beep="forceRefreshPage"></hite-beeper>
      </div>
      <Configdialog ref="config" :title="title" :scale="containerScaleX"/>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.industrial-screen-container-wrapper {
  width: 100%;
  height: 100%;
}

.industrial-screen-container {
  background: linear-gradient(180deg, #0d0c1a 0%, #0c0c19 59%, #14243d 100%);
}

.real-industrial-screen-container {
  position: absolute;
  width: 1920px;
  height: 1080px;
  background: url("~static/images/custom/zjm/background.png") no-repeat;
  background-size: 100% auto;
  transform-origin: 0 0;

  &.real-industrial-screen-container-gt {
    background: url("~static/images/industrialScreen/bg-gt.png") no-repeat;
  }

  &.real-industrial-screen-container-fengJiaTa {
    background: url("~static/images/industrialScreen/fengJiaTa/bg.png") no-repeat;
  }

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
    background: linear-gradient(180deg, #ffffff 0%, #dbf9ff 65%, #48deff 100%);
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;

    &::before {
      content: attr(data-text);
      position: absolute;
      z-index: -1;
      text-shadow: 0 4px 4px rgba(0, 0, 0, 0.25),
        0 0 4px rgba(255, 255, 255, 0.48);
    }
  }

  .industrial-screen-date {
    position: absolute;
    left: 1518px;
    top: 33px;
    height: 22px;
    font-weight: 400;
    font-size: 14px;
    color: #ffffff;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    text-transform: none;
  }

  .industrial-screen-top-image {
    position: absolute;
    width: 1920px;
    height: 120px;
    background-image: url("~static/images/industrialScreen/title_bg.png");
  }

  .industrial-screen-top-image2 {
    position: absolute;
    width: 600px;
    height: 140px;
    left: 660px;
    background-image: url("~static/images/industrialScreen/title_bg2.png");
  }

  .industrial-screen-bottom-image {
    position: absolute;
    width: 1920px;
    height: 500px;
    bottom: 0;
    background-image: url("~static/images/industrialScreen/bottom_bg.png");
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
    height: 560px;
    top: 140px;
    left: 560px;

    &.industrial-screen-topo-container-gt {
      width: 930px;
      left: 490px;
    }
  }
}

.liuzhuangmeikuang {
  background: #14243e;
  .remove-bg {
    .base-header {
      background: none;
    }

    &.base-container .base-header-left {
      background: none;
    }
  }

  .header {
    position: relative;
    padding-top: 40px;

    &-bg {
      position: absolute;
      width: 100%;
      top: 0;
    }

    .title {
      position: relative;
      z-index: 1;
      font-size: 36px;
      text-align: center;
      margin: 0;
      background-image: linear-gradient(to bottom,
          #ffffff,
          #befbff); // 背景线性渐变
      color: #ffffff; // 兜底颜色，防止文字裁剪不生效
      background-clip: text;
      -webkit-background-clip: text; // 背景被裁减为文字的前景色
      -webkit-text-fill-color: transparent; // 文字填充为透明，优先级比color高。

      .logo {
        position: relative;
        top: 5px;
      }

      .set {
        position: absolute;
        top: 10px;
        right: 10px;
        cursor: pointer;
        z-index: 9999;
      }
    }

    .set {
      position: absolute;
      top: 10px;
      right: 10px;
      cursor: pointer;
      z-index: 9999;
    }
  }
  .container-panel-modify {
    transform: scale(0.95);
    position: relative;
    top:-60px;
  }
}
</style>
