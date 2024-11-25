<template>
  <div class="container" ref="containerWrapper">
    <!-- -->
    <div class="scale-layer" ref="scaleLayer">
      <div class="header">
        <h1 class="title">{{ title }}</h1>
        <div class="header-bg">
          <hite-lottie :options="headerBgLottieOptions" />
        </div>
      </div>
      <div class="main-content">
        <div
          class="left"
          v-if="config"
          :style="scale < 1 ? 'left: -200px;' : ''"
        >
          <div class="industrial-screen-resource-count">
            <industrial-screen-resource-count
              :config="config.resourceCountConfig"
            />
          </div>

          <div class="industrial-screen-network-top5">
            <industrial-screen-performance-top5
              :config="config.networkTop5Config"
            />
          </div>
          <div class="industrial-screen-host-top5">
            <industrial-screen-performance-top5
              :config="config.hostTop5Config"
            />
          </div>
        </div>
        <div class="center">
          <div v-if="centerData" class="24-hours-data">
            <OverviewEarth :form="centerData[0]" />
          </div>
          <div v-if="config" class="industrial-screen-link-top10">
            <industrial-screen-performance2-top10
              :config="config.linkTop10Config"
            />
          </div>
        </div>
        <div class="right" v-if="config">
          <div class="industrial-screen-alarm">
            <industrial-screen-alarm :config="config.currentAlarmConfig" />
          </div>
          <div class="industrial-screen-health">
            <industrial-screen-health :config="config.healthConfig" />
          </div>
          <div class="industrial-screen-alarm-d7">
            <industrial-screen-alarm7d :config="config.alarm7dConfig" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import moment from "moment";
import { getBoard } from "@/api/customized/zjm";
import headerBgJSON from "/static/images/custom/zjm/header-bg.json";
import {
  getCloudChartDialogCfg,
  getOnlineRateDialogCfg,
  getAlarmDialogCfg,
  getPeakDialogCfg,
} from "../../utils/config.js";
import CloudChartDialog from "../cloudChartDialog/index.vue";
import OnlineRateDialog from "../onlineRateDialog/index.vue";
import AlarmDialog from "../alarmDialog/index.vue";
import PeakDialog from "../peakDialog/index.vue";
import { cloudCfgMap } from "../../utils/config.js";
import { debounce } from "lodash";

import industrialScreenService from "@/api/home/industrialScreenService.js";
import widgetService from "@/api/home/widget/widgetService";
import industrialScreenResourceCount from "@/app/home/industrialScreen/resourceCount/index.vue";
import industrialScreenPerformanceTop5 from "@/app/home/industrialScreen/performanceTop5/index.vue";
import industrialScreenPerformance2Top10 from "@/app/home/industrialScreen/performance2Top10/index.vue";
import IndustrialScreenAlarm7d from "@/app/home/industrialScreen/alarm7d/index.vue";
import IndustrialScreenHealth from "@/app/home/industrialScreen/health/index.vue";
import IndustrialScreenAlarm from "@/app/home/industrialScreen/alarm/index.vue";
import OverviewEarth from "../overviewEarth/index.vue";

export default {
  name: "zjmWideScreenSecond",
  components: {
    industrialScreenResourceCount,
    industrialScreenPerformanceTop5,
    industrialScreenPerformance2Top10,
    IndustrialScreenAlarm,
    IndustrialScreenHealth,
    IndustrialScreenAlarm7d,
    OverviewEarth,
  },
  data() {
    return {
      headerBgLottieOptions: {
        jsonData: headerBgJSON,
      },
      boardInfo: {},
      cloud: {},
      resizeObserver: null,
      cloudChartDialogCfg: getCloudChartDialogCfg(),
      onlineRateDialogCfg: getOnlineRateDialogCfg(),
      alarmDialogCfg: getAlarmDialogCfg(),
      peakDialogCfg: getPeakDialogCfg(),
      config: null,
      scale: 1,
      centerData: null,
      title: "工业大屏",
    };
  },

  computed: {},

  mounted() {
    if (window.localStorage.getItem("wideScreenTitle")) {
      this.title = window.localStorage.getItem("wideScreenTitle");
    }
    industrialScreenService.getSettings().then((res) => {
      if (res.status === 200) {
        this.config = res.data;
        this.$nextTick(() => {
          this.handleResize();
          // window.addEventListener('resize', this.handleResize);
          this.resizeObserver = new ResizeObserver((items) => {
            items.forEach(() => {
              this.handleResize();
            });
          });
          this.resizeObserver.observe(this.$refs.containerWrapper);
        });
      }
    });

    const params = {
      config: {
        hasSetting: true,
        name: "network_hardware",
        id: 19,
        label: "24小时运行概览",
        showLabel: "0",
        frequency: 300,
      },
    };
    widgetService
      .queryWidgetByName("operational_overview", params)
      .then((res) => {
        if (res.status === 200) {
          this.centerData = res.data;
        }
      });
  },

  beforeDestroy() {
    // window.removeEventListener('resize', this.handleResize);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  },

  methods: {
    reload() {
      getBoard().then((res) => {
        if (res.status === 200) {
          this.boardInfo = res.data;
          this.cloud = this.boardInfo.indicators.find(
            (item) => item.name === "cloud"
          );
        }
      });
    },

    openSet() {
      console.info("openSet");
      this.$refs.config.visible = true;
    },

    handleResize: debounce(function () {
      const designWidth = 1920;
      const designHeight = 1080;
      let nowWidth = this.$refs.containerWrapper.offsetWidth;
      let nowHeight = this.$refs.containerWrapper.offsetHeight;
      this.scale = Math.min(nowWidth / designWidth, nowHeight / designHeight);
      this.$refs.scaleLayer.style.transform = `scale(${
        this.scale
      }) translateY(-${((1 - this.scale) * designHeight) / 2}px)`;
    }, 200),

    onClick(name) {
      let part = name.split(":");
      if (part[0] === "cloud") {
        this.openCloudChartDialog({ type: name });
      } else if (part[0] === "baseStation") {
        if (part[1] === "onlineRate") {
          this.openOnlineRateDialog(part[0], "井下基站在线率");
        } else {
          this.openAlarmDialog(part[0], "井下基站断线告警");
        }
      } else if (part[0] === "networkSecurityDevices") {
        this.openAlarmDialog(part[0], "网络安全设备断线告警");
      } else if (part[0] === "video") {
        if (part[1] === "onlineRate") {
          this.openOnlineRateDialog(part[0], "工业视频在线率");
        } else {
          this.openAlarmDialog(part[0], "工业视频掉线告警");
        }
      } else if (part[0] === "coreSwitch") {
        if (part[1] === "cpu") {
          this.openPeakDialog(part[0], "核心交换机CPU峰值", "cpu");
        } else {
          this.openPeakDialog(part[0], "核心交换机内存峰值", "memory");
        }
      }
    },
    openCloudChartDialog({ type }) {
      const config = cloudCfgMap[type];

      if (!config) {
        return console.log(`不支持的类型：${type}`);
      }

      const { resourceType, title, name } = config;
      this.cloudChartDialogCfg.visible = true;
      this.cloudChartDialogCfg.resourceType = resourceType;
      this.cloudChartDialogCfg.title = title;
      this.cloudChartDialogCfg.name = name;
      const { beginTime, endTime } = this.boardInfo;
      this.cloudChartDialogCfg.dateRange = [beginTime, endTime];
    },
    closeCloudChartDialog() {
      this.cloudChartDialogCfg = getCloudChartDialogCfg();
    },

    openOnlineRateDialog(name, label) {
      this.onlineRateDialogCfg.visible = true;
      this.onlineRateDialogCfg.title = label;
      this.onlineRateDialogCfg.name = name;
    },
    closeOnlineRateDialog() {
      this.onlineRateDialogCfg = getOnlineRateDialogCfg();
    },

    openAlarmDialog(name, label) {
      this.alarmDialogCfg.visible = true;
      this.alarmDialogCfg.title = label;
      this.alarmDialogCfg.name = name;
    },
    closeAlarmDialog() {
      this.alarmDialogCfg = getAlarmDialogCfg();
    },

    openPeakDialog(name, label, item) {
      this.peakDialogCfg.visible = true;
      this.peakDialogCfg.title = label;
      this.peakDialogCfg.name = name;
      this.peakDialogCfg.item = item;
    },
    closePeakDialog() {
      this.peakDialogCfg = getPeakDialogCfg();
    },
  },
};
</script>

<style lang="scss" scoped>
.container {
  color: #fff;
  background-image: url("/static/images/custom/zjm/background.png");
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;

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
      background-image: linear-gradient(
        to bottom,
        #ffffff,
        #befbff
      ); // 背景线性渐变
      color: #ffffff; // 兜底颜色，防止文字裁剪不生效
      background-clip: text;
      -webkit-background-clip: text; // 背景被裁减为文字的前景色
      -webkit-text-fill-color: transparent; // 文字填充为透明，优先级比color高。
    }

    .set {
      position: absolute;
      top: 10px;
      right: 10px;
      cursor: pointer;
      z-index: 9999;
    }
  }

  .main-content {
    scale: 0.9;
    padding: 50px;
    display: flex;
    height: 925px;
    justify-content: space-between;

    .clickable {
      cursor: pointer;
    }

    .left {
      position: relative;
      width: 490px;
      left: -50px;
      top: -20px;
      min-width: 360px;

      .title {
        font-size: 22px;
      }

      .table {
        span {
          display: inline-block;
        }

        .number {
          width: 10%;
          text-align: center;
        }

        .label {
          width: 60%;
        }

        .fullScore {
          width: 11%;
          text-align: center;
        }

        .score {
          width: 11%;
          text-align: center;
        }

        .header {
          margin-bottom: 15px;
        }

        .list {
          &-item {
            height: 48px;
            line-height: 48px;

            &.even {
              background: linear-gradient(
                90deg,
                rgba(11, 20, 47, 0.8) 0%,
                rgba(11, 20, 47, 0.3) 100%
              );
            }

            &.odd {
              background: linear-gradient(
                90deg,
                rgba(64, 131, 210, 0.3) 0%,
                rgba(28, 187, 255, 0) 100%
              );
            }
          }
        }
      }
    }

    .center {
      position: relative;
      min-width: 800px;

      .left-brack {
        position: absolute;
        left: -60px;
        width: 200px;
        top: 150px;
      }

      .right-brack {
        position: absolute;
        right: -20px;
        width: 200px;
        top: 150px;
      }

      .title {
        position: relative;
        top: 0;
        font-size: 20px;
        text-align: center;

        img {
          position: relative;
          top: 5px;
        }
      }

      .center-text {
        position: relative;
        margin-top: 200px;
        font-size: 40px;
        text-align: center;

        p {
          position: relative;
        }

        .p1 {
          margin-bottom: 20px;
        }

        .earth {
          position: absolute;
          top: -150px;
          left: -50px;

          video {
            position: absolute;
          }
        }
      }

      .small {
        font-size: 30px;
      }

      &-card {
        width: 720px;
        margin-top: 300px;
        padding-left: 40px;

        &.card {
          .img {
            position: relative;
            left: 40px;
            top: 40px;

            &-element {
              position: relative;
              top: 25px;
              left: 25px;
            }
          }

          .info {
            width: 500px;
            margin-left: 100px;

            .title {
              top: 0;

              .tips {
                cursor: pointer;
                position: relative;
                top: -2px;
                width: 18px;
                height: 18px;
              }
            }

            .item {
              width: 200px;
              margin-bottom: 8px;
            }
          }
        }
      }
    }

    .right {
      position: relative;
      left: 90px;
      top: -20px;
      width: 490px;
      padding-left: 120px;
    }

    .halo-scan {
      position: absolute;
      width: 120px;
    }

    .card {
      display: flex;
      margin-bottom: 20px;
      position: relative;

      .img {
        position: absolute;
        top: 30px;
        left: -80px;

        &-element {
          position: relative;
          top: 25px;
          left: 25px;
          z-index: 2;
        }

        .halo-scan {
          top: 0;
        }
      }

      .info {
        padding-left: 50px;

        .title {
          margin-bottom: 15px;
          text-align: left;
          font-size: 20px;

          img {
            vertical-align: text-bottom;
          }

          .tips {
            cursor: pointer;
            position: relative;
            top: -2px;
            width: 18px;
            height: 18px;
          }
        }

        .item {
          background: linear-gradient(
            90deg,
            rgba(28, 187, 255, 0) 0%,
            rgba(64, 131, 210, 0.3) 100%
          );
          height: 30px;
          line-height: 30px;
          margin-bottom: 4px;
          width: 320px;

          .icon {
            img {
              vertical-align: text-bottom;
            }
          }

          .label {
          }

          .value {
            width: 50px;
            text-align: left;
            float: right;
            margin-right: 10px;
          }
        }
      }
    }
  }
}

.industrial-screen-resource-count {
  position: absolute;
  left: -10px;
  top: 30px;
  width: 480px;
  height: 300px;
}

.industrial-screen-network-top5 {
  position: absolute;
  left: -10px;
  top: 312px;
  width: 480px;
  height: 300px;
}

.industrial-screen-host-top5 {
  position: absolute;
  left: -10px;
  top: 600px;
  width: 480px;
  height: 300px;
}

.industrial-screen-link-top10 {
  position: absolute;
  left: -60px;
  bottom: -50px;
  width: 897px;
  height: 300px;
}

.industrial-screen-alarm {
  position: absolute;
  left: 0;
  top: 30px;
  width: 480px;
  height: 300px;
}

.industrial-screen-health {
  position: absolute;
  left: 0;
  top: 310px;
  width: 480px;
  height: 300px;
}

.industrial-screen-alarm-d7 {
  position: absolute;
  left: 0;
  top: 610px;
  width: 480px;
  height: 300px;
}
</style>

<style lang="scss">
.zjm-label-tip {
  width: 300px;
}
</style>
