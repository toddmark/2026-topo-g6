<template>
  <div ref="netStormGlobal" class="net-storm-global-notify">
    <div ref="netStormGlobalModel" class="netStormGlobalModel"></div>
    <div class="box-container">
      <div
        :id="`storm-global-${item.id}-${item.alarmTime}`"
        v-for="(item, index) in alarmInfos"
        :class="`container ${AlarmLevel[item.alarmLevel || 5].name}`"
      >
        <div class="el-dialog__header"></div>
        <div class="header-icon">
          <img src="@static/images/netStorm/icon.svg" alt="" />
        </div>
        <p class="title">监测当前存在网络广播风暴风险</p>
        <p class="date">告警时间：{{ formatTime(item.alarmTime) }}</p>
        <div class="storm-icon">
          <img :src="getAlarmLevelImg(item.alarmLevel)" alt="" />
        </div>
        <div v-if="!$isIpRangeRole()"  class="button" @click="gotoDetail(item, index)">
          <span class="text">告警详情</span>
        </div>
        <div class="close" @click="closeNotice(item, index)">
          <i class="el-icon-close"></i>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// 请先关闭下方窗口
import utils from "@/utils/utils.js";

export default {
  name: "HportalNetStorm",
  props: ["alarmInfo"],

  data() {
    return {
      AlarmLevel: this.__getTopoAlarmLevel(),
      alarmInfos: [],
    };
  },

  watch: {
    alarmInfo(newVal) {
      this.alarmInfos.push(newVal);
      this.$refs["netStormGlobal"].style.display = "block";
    },
  },

  mounted() {},

  methods: {
    formatTime(val) {
      return utils.timestampToString(val);
    },

    gotoDetail(item) {
      this.$toPage({
        name: "alarmDetail",
        params: { id: item.id },
      });
      this.closeNotice(item);
    },

    closeNotice(item, index) {
      this.alarmInfos.splice(index, 1);
      const container = this.$refs["netStormGlobal"];
      if (this.alarmInfos.length === 0) {
        container.style.display = "none";
      }
      if (this.$$dialogOpen) {
        // this.$warn("请先关闭当前弹窗!");
      }
    },

    getAlarmLevelImg(alarmLevel) {
      return require(`@static/images/netStorm/${this.AlarmLevel[alarmLevel || 5].name}.svg`);
    },
  },
};
</script>

<style lang="scss" scoped>
.net-storm-global-notify {
  height: 100vh;
  position: fixed;
  padding-top: 30vh;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  overflow: hidden;
  margin: 0;
  z-index: 9999;
  display: none;
  .netStormGlobalModel {
    position: absolute;
    left: 0;
    top: 0;
    width: 100vw;
    height: 100vh;
    background: #000;
    opacity: 0.5;
  }
  .box-container {
    overflow: auto;
    height: 560px;
    position: relative;
  }
  .container {
    position: relative;
    padding: 24px 16px;
    padding-left: 70px;
    margin: 0 auto;
    margin-bottom: 10px;
    width: 700px;
    height: auto;
    box-shadow: 0px 0px 10px 0px rgba(0, 0, 0, 0.2);
    border-radius: 8px;
    color: #fff;
    .el-dialog__header {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 20px;
    }

    .header-icon {
      position: absolute;
      left: 40px;
    }
    .title {
      font-size: 16px;
      font-weight: 600;
      line-height: 24px;
    }
    .date {
      margin-top: 15px;
      font-size: 14px;
    }
    .storm-icon {
      position: absolute;
      top: 0;
      right: 200px;
      img {
        width: 80%;
        animation: spin 2s linear infinite;
      }
    }
    @keyframes spin {
      100% {
        -webkit-transform: rotate(360deg);
        transform: rotate(360deg);
      }
    }

    .button {
      position: absolute;
      top: 32px;
      right: 80px;
      cursor: pointer;

      .text {
        border-radius: 30px;
        padding: 8px;
        border: 1px solid #fff;
        font-size: 14px;
      }
    }

    .close {
      position: absolute;
      top: 12px;
      right: 10px;
      font-size: 22px;
      cursor: pointer;
    }

    &.urgency {
      background: linear-gradient(
        180deg,
        rgba(235, 0, 0, 0.8) 0%,
        rgba(246, 58, 65, 0.8) 100%
      );
    }
    &.senior {
      background: linear-gradient(
        180deg,
        rgba(160, 17, 146, 0.8) 0%,
        rgba(194, 58, 181, 0.8) 100%
      );
    }
    &.lurgency {
      background: linear-gradient(
        180deg,
        rgba(235, 85, 0, 0.8) 0%,
        rgba(246, 137, 58, 0.8) 100%
      );
    }
    &.general {
      background: linear-gradient(
        180deg,
        rgba(235, 183, 0, 0.8) 0%,
        rgba(246, 205, 58, 0.8) 100%
      );
    }
    &.hint {
      background: linear-gradient(
        180deg,
        rgba(1, 120, 229, 0.8) 0%,
        rgba(45, 72, 237, 0.8) 100%
      );
    }
  }
}
</style>
