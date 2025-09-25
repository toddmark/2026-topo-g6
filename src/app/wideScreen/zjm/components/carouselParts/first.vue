<template>
  <div class="container" ref="containerWrapper">
    <!-- -->
    <div class="scale-layer" ref="scaleLayer">
      <div class="header">
        <h1 class="title">{{ boardInfo.title }}</h1>
        <span class="set" @click="openSet"
          ><img src="/static/images/custom/zjm/config-btn.svg"
        /></span>
        <div class="header-bg">
          <hite-lottie :options="headerBgLottieOptions" />
        </div>
      </div>
      <div class="main-content">
        <div class="left">
          <div class="title">常态化运行指标评分表</div>
          <div class="table">
            <div class="header">
              <span class="number">序号</span>
              <span class="label">考核项</span>
              <span class="fullScore">分值</span>
              <span class="score">得分</span>
            </div>
            <div class="list">
              <!-- <el-tooltip
              v-el-tooltip-fullscreen
              :key="item.name"
              class="item"
              effect="dark"
              :content="`【${item.label}】 ${item.tip}`"
              placement="bottom"
              popper-class="zjm-label-tip"
            > -->
              <div
                class="list-item"
                :class="index % 2 ? 'even' : 'odd'"
                v-for="(item, index) in boardInfo.indicators"
              >
                <span class="number">{{ index + 1 }}</span>
                <span class="label">{{ item.label }}</span>
                <span class="fullScore">{{ item.fullScore }}</span>
                <span class="score">{{ item.score }}</span>
              </div>
              <!-- </el-tooltip> -->
            </div>
          </div>
        </div>
        <div class="center">
          <div class="left-brack">
            <hite-lottie :options="brackLeftLottieOptions" />
          </div>
          <div class="right-brack">
            <hite-lottie :options="brackRightLottieOptions" />
          </div>
          <div class="title">
            <img src="/static/images/custom/zjm/left-wing.svg" />
            考核周期: {{ titleCycle }}
            <img src="/static/images/custom/zjm/right-wing.svg" />
          </div>
          <section class="center-text">
            <div class="earth">
              <video autoplay loop>
                <source
                  src="/static/images/custom/zjm/earth-1.webm"
                  type="video/webm"
                />
              </video>
              <video autoplay loop>
                <source
                  src="/static/images/custom/zjm/earth-2.webm"
                  type="video/webm"
                />
              </video>
              <video autoplay loop>
                <source
                  src="/static/images/custom/zjm/earth-3.webm"
                  type="video/webm"
                />
              </video>
            </div>
            <p class="p1">
              {{ boardInfo.score }}/<span class="small">{{
                boardInfo.fullScore
              }}</span>
            </p>
            <p>考核得分</p>
          </section>
          <div class="card center-card">
            <div class="img">
              <img
                class="img-element"
                src="/static/images/custom/zjm/cloud.svg"
              />
              <div class="halo-scan">
                <hite-lottie :options="haloScanLottieOptions" />
              </div>
            </div>
            <div class="info">
              <div class="title">
                <img src="/static/images/custom/zjm/icon-big.svg" />{{
                  cloud.label
                }}

                <el-tooltip
                  v-el-tooltip-fullscreen
                  effect="dark"
                  :content="`【${cloud.label}】 ${cloud.tip}`"
                  placement="bottom"
                  popper-class="zjm-label-tip"
                >
                  <hite-svg-theme class="tips" icon="#icon-a-tishi3" />
                </el-tooltip>
              </div>
              <hite-row>
                <hite-col :span="24">
                  <div class="item">
                    <span class="icon"
                      ><img src="/static/images/custom/zjm/icon-small.svg"
                    /></span>
                    <span class="label">得分</span>
                    <span class="value">{{ cloud.score }}</span>
                  </div>
                </hite-col>
                <hite-col
                  :span="12"
                  v-for="subItem in cloud.items"
                  :key="subItem.name"
                >
                  <div class="item clickable" @click="onClick(subItem.name)">
                    <span class="icon"
                      ><img src="/static/images/custom/zjm/icon-small.svg"
                    /></span>
                    <span class="label">{{ subItem.label }}</span>
                    <span class="value"
                      >{{ subItem.value }}{{ subItem.unit }}</span
                    >
                  </div>
                </hite-col>
              </hite-row>
            </div>
          </div>
        </div>
        <div class="right">
          <div class="card" v-for="item in rightList" :key="item.name">
            <div class="img">
              <img
                class="img-element"
                :src="`/static/images/custom/zjm/${item.name}.svg`"
              />
              <div class="halo-scan">
                <hite-lottie :options="haloScanLottieOptions" />
              </div>
              <img />
            </div>
            <div class="info">
              <div class="title">
                <img src="/static/images/custom/zjm/icon-big.svg" />{{
                  item.label
                }}

                <el-tooltip
                  v-el-tooltip-fullscreen
                  effect="dark"
                  :content="`【${item.label}】 ${item.tip}`"
                  placement="bottom"
                  popper-class="zjm-label-tip"
                >
                  <hite-svg-theme class="tips" icon="#icon-a-tishi3" />
                </el-tooltip>
              </div>

              <div class="item">
                <span class="icon"
                  ><img src="/static/images/custom/zjm/icon-small.svg"
                /></span>
                <span class="label">得分</span>
                <span class="value">{{ item.score }}</span>
              </div>
              <div
                class="item clickable"
                v-for="subItem in item.items"
                :key="subItem.name"
                @click="onClick(subItem.name)"
              >
                <span class="icon"
                  ><img src="/static/images/custom/zjm/icon-small.svg"
                /></span>
                <span class="label">{{ subItem.label }}</span>
                <span class="value">{{ subItem.value }}{{ subItem.unit }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <ConfigDialogVue ref="config" @change="reload" />
    <CloudChartDialog
      v-if="cloudChartDialogCfg.visible"
      :visible="cloudChartDialogCfg.visible"
      :title="cloudChartDialogCfg.title"
      :resourceType="cloudChartDialogCfg.resourceType"
      :dateRange="cloudChartDialogCfg.dateRange"
      :name="cloudChartDialogCfg.name"
      @close="closeCloudChartDialog"
    />

    <OnlineRateDialog
      v-if="onlineRateDialogCfg.visible"
      :visible="onlineRateDialogCfg.visible"
      :title="onlineRateDialogCfg.title"
      :name="onlineRateDialogCfg.name"
      @close="closeOnlineRateDialog"
    />

    <AlarmDialog
      v-if="alarmDialogCfg.visible"
      :visible="alarmDialogCfg.visible"
      :title="alarmDialogCfg.title"
      :name="alarmDialogCfg.name"
      @close="closeAlarmDialog"
    />

    <PeakDialog
      v-if="peakDialogCfg.visible"
      :visible="peakDialogCfg.visible"
      :title="peakDialogCfg.title"
      :name="peakDialogCfg.name"
      :item="peakDialogCfg.item"
      @close="closePeakDialog"
    />
  </div>
</template>

<script>
import moment from "moment";
import ConfigDialogVue from "../../ConfigDialog.vue";
import { getBoard } from "@/api/customized/zjm";
import brackLeftJSON from "/static/images/custom/zjm/brack-left.json";
import brackRightJSON from "/static/images/custom/zjm/brack-right.json";
import haloScanJSON from "/static/images/custom/zjm/halo-scan.json";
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

export default {
  name: "zjmWideScreenFirst",
  props: {
    active: Boolean,
  },
  components: {
    CloudChartDialog,
    OnlineRateDialog,
    AlarmDialog,
    PeakDialog,
    ConfigDialogVue,
  },

  watch: {
    active(newVal) {
      if (!newVal) {
        this.cloudChartDialogCfg.visible = false;
        this.onlineRateDialogCfg.visible = false;
        this.alarmDialogCfg.visible = false;
        this.peakDialogCfg.visible = false;
      }
    },
  },
  data() {
    return {
      brackLeftLottieOptions: {
        jsonData: brackLeftJSON,
      },
      brackRightLottieOptions: {
        jsonData: brackRightJSON,
      },
      haloScanLottieOptions: {
        jsonData: haloScanJSON,
      },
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
    };
  },

  computed: {
    rightList() {
      const content = [
        "baseStation",
        "coreSwitch",
        "networkSecurityDevices",
        "video",
      ];
      const temp = [];
      this.boardInfo?.indicators?.forEach((item) => {
        if (content.includes(item.name)) {
          temp.push(item);
        }
      });
      return temp;
    },

    titleCycle() {
      const formatStr = "YYYY-MM-DD HH:mm:ss";
      return (
        moment(this.boardInfo.beginTime).format(formatStr) +
        " - " +
        moment(this.boardInfo.endTime).format(formatStr)
      );
    },
  },

  mounted() {
    getBoard().then((res) => {
      if (res.status === 200) {
        this.boardInfo = res.data;
        this.cloud = this.boardInfo.indicators.find(
          (item) => item.name === "cloud"
        );

        this.resizeObserver = new ResizeObserver((items) => {
          items.forEach(() => {
            this.handleResize();
          });
        });
        this.resizeObserver.observe(this.$refs.containerWrapper);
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
      this.$refs.config.visible = true;
    },

    handleResize: debounce(function () {
      const designWidth = 1920;
      const designHeight = 1080;
      let nowWidth = this.$refs.containerWrapper.offsetWidth;
      let nowHeight = this.$refs.containerWrapper.offsetHeight;
      const scale = Math.min(nowWidth / designWidth, nowHeight / designHeight);
      this.$refs.scaleLayer.style.transform = `scale(${scale}) translateY(-${
        ((1 - scale) * designHeight) / 2
      }px)`;
    }, 200),

    onClick(name) {
      this.$emit("stopPlay");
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
      this.$emit('autoPlay');
    },

    openOnlineRateDialog(name, label) {
      this.onlineRateDialogCfg.visible = true;
      this.onlineRateDialogCfg.title = label;
      this.onlineRateDialogCfg.name = name;
    },
    closeOnlineRateDialog() {
      this.onlineRateDialogCfg = getOnlineRateDialogCfg();
      this.$emit('autoPlay');
    },

    openAlarmDialog(name, label) {
      this.alarmDialogCfg.visible = true;
      this.alarmDialogCfg.title = label;
      this.alarmDialogCfg.name = name;
    },
    closeAlarmDialog() {
      this.alarmDialogCfg = getAlarmDialogCfg();
      this.$emit('autoPlay');
    },

    openPeakDialog(name, label, item) {
      this.peakDialogCfg.visible = true;
      this.peakDialogCfg.title = label;
      this.peakDialogCfg.name = name;
      this.peakDialogCfg.item = item;
    },
    closePeakDialog() {
      this.peakDialogCfg = getPeakDialogCfg();
      this.$emit('autoPlay');
    },
  },
};
</script>

<style lang="scss" scoped>
.container {
  color: #fff;
  background-image: url("~static/images/custom/zjm/background.png");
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
    padding: 50px;
    display: flex;
    justify-content: space-between;

    .clickable {
      cursor: pointer;
    }

    .left {
      padding-top: 50px;
      width: 490px;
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
      margin-top: 60px;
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
</style>

<style lang="scss">
.zjm-label-tip {
  width: 300px;
}
</style>
