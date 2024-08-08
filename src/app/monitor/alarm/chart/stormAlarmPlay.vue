<template>
  <!-- <hite-dialog
    title="风暴播放"
    :visible.sync="dialogVisible"
    width="1100px"
    @close="dialogVisible = false"
  > -->
  <div v-loading="loading" class="storm-play-container">
    <div class="topo-graph">
      <div ref="mountNode" class="mount-node" id="storm-play-topo"></div>
    </div>
    <div class="lineChart-container">
      <div style="height: 300px" ref="chart" />
    </div>
    <div class="play-control">
      <el-slider
        class="slider"
        v-model="sliderValue"
        :min="0"
        :max="playlist.length > 0 ? playlist.length - 1 : 1"
        :format-tooltip="formatTooltip"
      >
      </el-slider>
      <div class="play-buttons">
        <i class="button el-icon-caret-left" @click="stepClick('left')"></i>

        <i
          v-if="timer === null"
          class="button el-icon-video-play"
          @click="playStorm"
        ></i>
        <i v-else class="button el-icon-video-pause" @click="pauseStorm"></i>

        <i class="button el-icon-caret-right" @click="stepClick('right')"></i>
      </div>
    </div>
    <hite-static-table
      class="storm-timer-table"
      ref="table"
      :value="tableList"
      :config="tableConfig"
      @sortChange="sortChange"
    >
      <template v-slot:row="data">
        <template v-if="data.column.name === 'connector'">
          <span v-if="data.row.connector">连通</span>
          <span v-else class="exception-text">断开</span>
        </template>
        <template v-if="data.column.name === 'cpu'">
          <span :class="data.row.cpuException && 'exception-text'">{{
            data.row.cpu || "--"
          }}</span>
        </template>
        <template v-if="data.column.name === 'inPkt'">
          <span :class="data.row.inPktException && 'exception-text'">{{
            data.row.inPkt || "--"
          }}</span>
        </template>
        <template v-if="data.column.name === 'outPkt'">
          <span :class="data.row.outPktException && 'exception-text'">{{
            data.row.outPkt || "--"
          }}</span>
        </template>
        <template v-if="data.column.name === 'outDiscard'">
          <span :class="data.row.outDiscardException && 'exception-text'">{{
            data.row.outDiscard || "--"
          }}</span>
        </template>
      </template>
    </hite-static-table>
  </div>
  <!-- </hite-dialog> -->
</template>

<script>
import * as echarts from "echarts";
import G6 from "@antv/g6";
import utils from "@/utils/utils.js";

import stormService from "@/api/monitor/netStormSetting.js";
import registryTopoNode from "@/app/monitor/topology/g6Assets/topoNode.js";

export default {
  name: "HportalStormAlarmPlay",
  components: {},
  data() {
    return {
      loading: true,
      // dialogVisible: false,
      graph: null,
      playlist: [],
      sliderValue: 0,
      option: {},
      timer: null,
      tableConfig: {
        selectMode: false,
        height: 630,
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (
            (row.cpuException && column.property === "cpu") ||
            (row.inPktException && column.property === "inPkt") ||
            (row.outPktException && column.property === "outPkt") ||
            (row.outDiscardException && column.property === "outDiscard")
          ) {
            // return { background: "#e52626" };
          }
        },
        columns: [
          { name: "resourceLabel", label: "设备", width: 140, sortable: true },
          {
            name: "connector",
            label: "连通状态",
            width: 90,
            sortable: true,
            type: "template",
          },
          {
            name: "cpu",
            type: "template",
            label: "CPU使用率(%)",
            width: 130,
            sortable: true,
            sortMethod: (a, b) => {
              return Number(a.cpu) - Number(b.cpu);
            },
          },
          { name: "portName", label: "端口", width: 100, sortable: true },
          {
            name: "inPkt",
            type: "template",
            label: "进广播包(pps)",
            width: 120,
            sortable: true,
            sortMethod: (a, b) => {
              return Number(a.inPkt) - Number(b.inPkt);
            },
          },
          {
            name: "outPkt",
            type: "template",
            label: "出广播包(pps)",
            width: 120,
            sortable: true,
            sortMethod: (a, b) => {
              return Number(a.outPkt) - Number(b.outPkt);
            },
          },
          {
            name: "outDiscard",
            type: "template",
            label: "出丢包数(pps)",
            width: 120,
            sortable: true,
            sortMethod: (a, b) => {
              return Number(a.outDiscard) - Number(b.outDiscard);
            },
          },
          { name: "vlan", label: "vlan", sortable: true },
        ],
        sort: {},
      },
      tableList: [],
    };
  },

  mounted() {
    this.showDialog();
    const { path, params } = this.$route;
    this.$updateVisitedView({
      path,
      subTitle: params.label,
    });
  },

  watch: {
    sliderValue(val) {
      if (val < this.playlist.length) {
        const topoData = this.getCurrentTopoAlarmStorm(this.playlist[val]);
        this.tableList = this.playlist[val].stormDataList;

        topoData.forEach((item) => {
          const node = this.graph.findById(item.id);
          if (node) {
            node.update({
              alarmCount: item.alarmCount,
            });
          }
        });
      }
    },
  },

  beforeDestroy() {
    if (this.graph) {
      this.graph.destroy();
      this.graph = null;
    }
  },

  methods: {
    showDialog() {
      this.dialogVisible = !this.dialogVisible;
      if (this.dialogVisible) {
        const id = this.$route.params.id;
        stormService.playStormAlarmById(id).then((res) => {
          if (res.status === 200) {
            this.initPlayStorm(res.data);
            this.sliderValue = 0;
          } else {
            this.$errorTip(res.message);
          }
        });
      }
    },

    initPlayStorm(serverData) {
      this.playlist = serverData.stormPlayNodeList;
      if (this.playlist.length === 1) {
        //! 什么是特殊时刻，这就是
        this.playlist = this.playlist.concat(this.playlist);
      }

      registryTopoNode({
        ref: this,
        ALARMLEVEL: this.__getTopoAlarmLevel(),
      });

      const findCollectorId = this.playlist[0]?.stormDataList.find(item => item.server).resourceId;

      const allResourceId = [];

      const data = {
        nodes: serverData.deviceList.map((item) => {
          allResourceId.push(item.id);

          let img = this.__getMetaIcon(item.metaClass);
          let hasDeleted = !item.existResource;
          if (findCollectorId === item.id ||item.id === -1) {
            //这玩意是采集器
            img = "/static/images/topo/collector.svg";
            console.log("🚀 ~ nodes:serverData.deviceList.map ~ img:", img);
            hasDeleted = false;
          }

          return {
            id: item.id.toString(),
            label: item.ip || item.label,
            ip: item.ip || item.label,
            img,
            width: 50,
            config: {
              nodeLabelType: ["labelName"], // 联动配置：a1
              hasDeleted,
              customLabel: item.label, // 联动配置：a2
            },
            alarmCount: 0,
            style: {
              text: {
                color: this.$$theme === "dark" ? "#fff" : "#000",
              },
            },
          };
        }),

        edges: serverData.linkInstanceList
          .filter(
            (item) =>
              allResourceId.includes(item.fromId) &&
              allResourceId.includes(item.toId)
          )
          .map((item) => {
            return {
              id: item.id.toString(),
              source: item.fromId.toString(),
              target: item.toId.toString(),
            };
          }),
      };

      if (this.graph) {
        this.graph.destroy();
        this.graph = null;
      }

      this.graph = new G6.Graph({
        container: "storm-play-topo",
        width: 800,
        height: 400,
        linkCenter: true,
        layout: {
          type: "grid",
        },
        defaultNode: {
          type: "topo-node",
        },
        defaultEdge: {
          type: "line",
          style: {
            stroke: "#66bc57",
          },
        },
        modes: {
          default: [""],
        },
        fitViewPadding: 40,
        fitCenter: true,
      });

      this.graph.data(data);
      this.graph.render();
      // this.graph.fitView(10);
      this.playStorm();
      this.loading = false;

      // init chart
      this.myChart = echarts.init(this.$refs.chart, "hiteTheme");
      this.option = {
        xAxis: {
          type: "category",
          data: [],
          axisLine: {
            lineStyle: {
              color: this.$$theme == "dark" ? "#555B67" : "#DEDEDE",
            },
          },
          axisLabel: {
            color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
            // showMinLabel: true,
            showMaxLabel: true,
            hideOverlap: false,
            formatter: function (value) {
              return utils.timestampToString(value, "HH:mm:ss");
            },
          },
        },
        yAxis: {
          type: "value",
          axisLine: {
            lineStyle: {
              color: this.$$theme == "dark" ? "#555B67" : "#DEDEDE",
            },
          },
          axisLabel: {
            color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
            // showMinLabel: true,
            showMaxLabel: true,
            hideOverlap: false,
            formatter: function (value) {
              return value.toFixed(2) + "%"; // %
            },
          },
        },
        series: [
          {
            data: [],
            type: "line",
            symbolSize: 0,
          },
        ],
        tooltip: {
          show: true,
          trigger: "axis",
          formatter: "{c}%"
        },
      };

      this.option.xAxis.data = serverData.stormPlayNodeList.map((item) => {
        return item.collectorTime;
      });

      this.option.series[0].data = serverData.stormPlayNodeList.map((item) => {
        return item.errorRate;
      });
      // this.option.series[0].data = serverData.stormPlayNodeList.map((item) => {
      //   const xaxisList = this.getCurrentTopoAlarmStorm(item);
      //   const sum = xaxisList.reduce((acc, cur) => {
      //     return acc + cur.alarmCount;
      //   }, 0);

      //   return sum;
      // });
      this.option.series[0].symbolSize =
        this.option.series[0].data.length === 1 ? 4 : 0;
      this.myChart.setOption(this.option);
    },

    formatTooltip(val) {
      if (!this.playlist[val]) {
        return val;
      }
      return utils.timestampToString(
        this.playlist[val].collectorTime,
        "YYYY-MM-dd HH:mm:ss"
      );
    },

    playStorm() {
      if (this.timer) {
        this.pauseStorm();
      } else {
        this.timer = setInterval(() => {
          this.sliderValue++;
          if (this.sliderValue === this.playlist.length) {
            this.pauseStorm();
          }
        }, 1000);
      }
    },

    pauseStorm() {
      clearInterval(this.timer);
      this.timer = null;
    },

    stepClick(type) {
      if (type === "left") {
        this.sliderValue -= 1;
      } else {
        this.sliderValue += 1;
      }
      if (this.sliderValue < 0) {
        this.sliderValue = 0;
      }
      if (this.sliderValue > this.playlist.length - 1) {
        this.sliderValue = this.playlist.length - 1;
      }
    },

    getCurrentTopoAlarmStorm(timeObj) {
      // 统计任意时间节点下，当前拓扑中错误数量
      const result = [];
      timeObj.stormDataList.map((item) => {
        let alarmCount = 0;
        const keys = [
          "connector",
          "inDiscardException",
          "inPktException",
          "outDiscardException",
          "outPktException",
          "cpuException",
        ];

        keys.forEach((key) => {
          if (key === "connector") {
            if (item[key] === false) {
              alarmCount++;
            }
          } else {
            if (item[key] === true) {
              alarmCount++;
            }
          }
        });

        result.push({
          id: item.resourceId.toString(),
          alarmCount,
        });
      });

      return result;
    },

    sortChange(prop) {
      return false;
      // if (prop) {
      //   this.tableList.sort((a, b) => {
      //     if (prop.column === "resourceLabel") {
      //       const num1 = Number(
      //         a.ip
      //           .split(".")
      //           .map((num) => `000${num}`.slice(-3))
      //           .join("")
      //       );
      //       const num2 = Number(
      //         b.ip
      //           .split(".")
      //           .map((num) => `000${num}`.slice(-3))
      //           .join("")
      //       );
      //       if (prop.order === "asc") {
      //         return num1 - num2;
      //       } else {
      //         return num2 - num1;
      //       }
      //     }

      //     if (prop.order === "asc") {
      //       console.log('asc',);
      //       return Number(a[prop.column]) - Number(b[prop.column]);
      //     } else {
      //       console.log('not asc',);
      //       return Number(b[prop.column]) - Number(a[prop.column]);
      //     }
      //   });
      // }
    },
  },
};
</script>

<style lang="scss" scoped>
.topo-graph {
  padding: 4px;
  .mount-node {
    text-align: center;
  }
}

.storm-timer-table {
  padding: 0 50px 20px;
  height: auto;
}
.play-control {
  margin-top: -50px;
  padding: 0 50px 20px;
  .slider {
    width: 87%;
    margin-left: 87px;
  }
  .play-buttons {
    text-align: center;
    color: var(--basic-font-color);
    font-size: 24px;
    .button {
      cursor: pointer;
      &:hover {
        color: #6cb2fd;
      }
    }
  }
}

.lineChart-container {
  padding: 0 70px;
}
.exception-text {
  color: #e52626;
}
.storm-play-container {
  overflow: auto;
  height: calc(100vh - 140px);
  width: 100%;
}
</style>
