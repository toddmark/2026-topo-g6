<template>
  <div>
    <div class="operational_overview-container">
      <div class="operational_overview-wrapper" ref="overviewContainer">
        <div
          class="chart_wrapper"
          :style="'width:' + 572 * ratio + 'px; height:' + 440 * ratio + 'px;'"
        >
          <div class="earth">
            近24小时运行概览
          </div>
          <div class="inner-chart_wrapper">
            <div class="bg-webm">
              <video autoplay loop>
                <source
                  src="@static/images/custom/zjm/centerEarth.webm"
                  type="video/webm"
                />
              </video>
              <video autoplay loop>
                <source
                  src="@static/images/custom/zjm/centerEarthLine.webm"
                  type="video/webm"
                />
              </video>
            </div>
            <div
              class="ball perf clickable"
              :style="
                'right:' +
                (294 * ratio + 49 * (ratio - 1)) +
                'px; bottom: ' +
                (44 * ratio + 49 * (ratio - 1)) +
                'px;'
              "
              @click="onClick('perf')"
            >
              <p class="ball-sum">{{ form.perf }}</p>
              <span class="ball-label"> 性能告警 </span>
            </div>
            <div
              class="ball offline clickable"
              :style="
                'right:' +
                (100 * ratio + 49 * (ratio - 1)) +
                'px; bottom: ' +
                (138 * ratio + 49 * (ratio - 1)) +
                'px;'
              "
              @click="onClick('offline')"
            >
              <p class="ball-sum">{{ form.offline }}</p>
              <span class="ball-label"> 离线告警 </span>
            </div>
            <div
              class="ball ip clickable"
              :style="
                'right:' +
                (206 * ratio + 49 * (ratio - 1)) +
                'px; top: ' +
                (56 * ratio + 49 * (ratio - 1)) +
                'px;'
              "
              @click="onClick('ip')"
            >
              <p class="ball-sum">{{ form.ip }}</p>
              <span class="ball-label"> IP告警 </span>
            </div>
            <div
              class="ball storm clickable"
              :style="
                'left:' +
                (94 * ratio + 49 * (ratio - 1)) +
                'px; bottom: ' +
                (108 * ratio + 49 * (ratio - 1)) +
                'px;'
              "
              @click="onClick('storm')"
            >
              <p class="ball-sum">{{ form.storm }}</p>
              <span class="ball-label"> 网络风暴告警 </span>
            </div>
            <div
              class="ball ringChange clickable"
              :style="
                'left:' +
                (264 * ratio + 49 * (ratio - 1)) +
                'px; bottom: ' +
                (-32 * ratio + 49 * (ratio - 1)) +
                'px;'
              "
              @click="onClick('ringChange')"
            >
              <p class="ball-sum">{{ form.ringChange }}</p>
              <span class="ball-label"> 环网切换 </span>
            </div>
            <div
              class="ball trap clickable"
              :style="
                'left:' +
                (-25 * ratio + 49 * (ratio - 1)) +
                'px; top: ' +
                (154 * ratio + 49 * (ratio - 1)) +
                'px;'
              "
              @click="onClick('trap')"
            >
              <p class="ball-sum">{{ form.trap }}</p>
              <span class="ball-label"> Trap告警 </span>
            </div>
            <div
              class="ball syslog clickable"
              :style="
                'left:' +
                (215 * ratio + 49 * (ratio - 1)) +
                'px; top: ' +
                (123 * ratio + 49 * (ratio - 1)) +
                'px;'
              "
              @click="onClick('syslog')"
            >
              <p class="ball-sum">{{ form.syslog }}</p>
              <span class="ball-label"> Syslog告警 </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- -->
  </div>
</template>

<script>
import moment from 'moment';
export default {
  name: "HportalIndex",
  props: {
    form: {
      type: Object,
      require: true,
    },
  },
  data() {
    return {
      ratio: 1,
    };
  },

  mounted() {},

  methods: {
    onClick(alarmType) {
      return;
      let now = new Date().getTime();
      let endTime = moment(now).format("YYYY-MM-DD HH:mm:ss");
      let startTime = moment(now - 24 * 3600 * 1000).format(
        "YYYY-MM-DD HH:mm:ss"
      );
      let query = {
        alarmType: alarmType,
        resourceId: -1,
        detectorId: -1,
      };
      let filters = [
        {
          column: "alarmTime",
          comparison: "BT",
          condition: "AND",
          params: startTime + "," + endTime,
          type: "Date",
        },
      ];
      if (["perf", "storm", "trap", "syslog", "ip"].includes(alarmType)) {
        query.filters = JSON.stringify(filters);
        this.$toPage({
          name: "alarmHistoryPage",
          query: query,
        });
      } else if (alarmType === "offline") {
        query.alarmType = "perf";
        filters.push({
          column: "indicatorName",
          comparison: "EQ",
          condition: "AND",
          params: "offOnline",
        });
        query.filters = JSON.stringify(filters);
        this.$toPage({
          name: "alarmHistoryPage",
          query: query,
        });
      } else if (alarmType === "config") {
        delete query.alarmType;
        filters = [
          {
            column: "updatedTime",
            comparison: "BT",
            condition: "AND",
            params: startTime + "," + endTime,
            type: "Date",
          },
        ];
        query.filters = JSON.stringify(filters);

        this.$toPage({
          name: "configChangePage",
          query: query,
        });
      } else if (alarmType === "ringChange") {
        delete query.alarmType;
        query.startTime = startTime;
        query.endTime = endTime;
        this.$toPage({
          name: "ringChangePage",
          query: query,
        });
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.operational_overview-container {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: auto;
  margin: 0 auto;
  position: relative;
  background: none;

  .clickable {
    // cursor: pointer;
  }

  .operational_overview-wrapper {
    padding-left: 50px;
    padding-right: 20px;
    padding-top: 30px;
    padding-bottom: 30px;
    width: 100%;
    height: 100%;
    min-height: 420px;
    min-width: 630px;
    display: flex;
    justify-content: center;
    align-items: center;
    overflow: hidden;
  }

  .chart_wrapper {
    margin: 0 auto;
    position: relative;

    .bg-webm {
      position: absolute;
      left: 0;
      top: 0;
      video {
        position: absolute;
        top: -240px;
        left: -420px;
      }
    }

    .earth {
      width: 260px;
      height: 260px;
      position: absolute;
      left: 50%;
      top: 50%;
      background: none;
      transform: translate(-145px, -50%);
      font-weight: 700;
      font-size: 26px;
      color: var(--basic-bg-color);
      line-height: 260px;
      text-align: center;
      z-index: 1;
    }

    .ellipse {
    }
    .inner-chart_wrapper {
      position: absolute;
      width: 0px;
      height: 0px;
      top: 50%;
      left: 50%;
    }

    .ball {
      width: 96px;
      height: 96px;
      position: absolute;
      background: url("~static/images/custom/zjm/bg-bubble.svg");
      background-size: contain;
      text-align: center;

      &.perf {
      }

      &.offline {
      }

      &.ip {
      }

      &.storm {
      }

      &.config {
      }

      &.trap {
      }

      &.ringChange {
      }

      &.syslog {
      }

      .ball-sum {
        font-weight: 400;
        font-size: 24px;
        color: #262626;
        height: 30px;
        line-height: 30px;
        margin-top: 22px;
      }

      .ball-label {
        font-weight: 400;
        font-size: 14px;
        color: #262626;
        height: 22px;
        line-height: 22px;
        cursor: default;
      }
    }
  }
}
</style>
