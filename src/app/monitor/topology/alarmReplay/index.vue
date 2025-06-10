<template>
  <div class="alarm-replay">
    <div class="play-control">
      <div class="play-control-header">
        <div class="play-control-item">
          <label>播放控制</label>
          <div class="item-content item-content-btns">
            <el-tooltip
              class="item"
              effect="dark"
              content="上一次"
              placement="top"
            >
              <hite-button
                icon="&#xe6d1;"
                circle
                class="replay-btn"
                :disabled="
                  !form.timeRange || form.timeRange[0] === form.timeRange[1]
                "
                @click.stop="changeOperate('pre')"
              >
              </hite-button>
            </el-tooltip>
            <el-tooltip
              v-if="play"
              class="item"
              effect="dark"
              content="暂停"
              placement="top"
            >
              <hite-button
                icon="&#xe6d4;"
                circle
                class="replay-btn"
                @click="alarmPlay"
              >
              </hite-button>
            </el-tooltip>
            <el-tooltip
              v-else
              class="item"
              effect="dark"
              content="播放"
              placement="top"
            >
              <hite-button
                icon="&#xe6d3;"
                circle
                class="replay-btn"
                :disabled="
                  !form.timeRange || form.timeRange[0] === form.timeRange[1]
                "
                @click="alarmPlay"
              >
              </hite-button>
            </el-tooltip>
            <el-tooltip
              class="item"
              effect="dark"
              content="下一次"
              placement="top"
            >
              <hite-button
                icon="&#xe6d2;"
                circle
                class="replay-btn"
                :disabled="
                  !form.timeRange || form.timeRange[0] === form.timeRange[1]
                "
                @click="changeOperate('next')"
              >
              </hite-button>
            </el-tooltip>
          </div>
        </div>
        <div class="play-control-item">
          <label>时间范围</label>
          <div class="item-content">
            <el-date-picker
              v-model="form.timeRange"
              @change="timeRangeChange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd HH:mm:ss"
              :picker-options="pickerOptions"
            >
            </el-date-picker>
          </div>
        </div>
        <div class="play-control-item">
          <label>播放频率</label>
          <div class="item-content">
            <hite-select
              v-model="interval"
              placeholder="请选择"
              :options="options"
            >
            </hite-select>
          </div>
        </div>
        <div class="play-control-item">
          <label>告警类型</label>
          <div class="item-content">
            <hite-checkbox-group class="check-list" v-model="alarmType">
              <el-checkbox
                v-for="(item, index) in alarmOptions"
                :label="item.value"
                :key="item.value"
                >{{ item.label }}</el-checkbox
              >
            </hite-checkbox-group>
          </div>
        </div>
      </div>
      <div class="play-control-footer">
        <div class="play-control-item">
          <el-slider
            class="slider"
            v-model="slider"
            :disabled="!form.timeRange"
            :show-tooltip="false"
            :min="form.timeRange ? +new Date(form.timeRange[0]) : 0"
            :max="form.timeRange ? +new Date(form.timeRange[1]) : 1"
            :marks="marks"
            @change="sliderChange"
          ></el-slider>
        </div>
      </div>
    </div>
    <div class="alarm-container">
      <div ref="topoContainer" class="graph-container" id="mountNode"></div>
      <div class="right-table-container">
        <hite-static-table
          ref="table"
          :config="tableConfig"
          :value="
            pageCopy.slice(
              (tableConfig.pageNum - 1) * tableConfig.pageSize,
              tableConfig.pageNum * tableConfig.pageSize
            )
          "
          class="alarm-play-table"
          @sortChange="sortChange"
        >
          <template v-slot:row="data">
            <alarm-label
              v-if="data.column.name === 'alarmLevel'"
              :value="data.row.alarmLevel"
            ></alarm-label>
            <template v-if="data.column.name === 'theme'">
              {{
                data.row.alarmValue != null &&
                data.row.alarmValue != "" &&
                JSON.parse(data.row.alarmValue).label
              }}
            </template>
            <template v-if="data.column.name === 'indicatorLabel'">
              {{
                (data.row.indicatorKey != null && data.row.indicatorKey !== ""
                  ? data.row.indicatorKey.split(":")[1]
                  : "") + data.row.indicatorLabel
              }}
            </template>
          </template>
        </hite-static-table>
        <div class="ip-table-pagination" v-if="page && page.length > 0">
          <el-pagination
            @size-change="tableSizeChange"
            @current-change="tableCurrentChange"
            :current-page.sync="tableConfig.pageNum"
            :page-sizes="[15, 30, 50, 100]"
            :page-size="tableConfig.pageSize"
            small
            layout="total, sizes, prev, pager, next, jumper"
            :total="tableConfig.total"
            popper-class="select_bottom"
          >
          </el-pagination>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import G6 from "@antv/g6";
import moment from "moment";

import { getTopology, alarmPlayback } from "@/api/topology";
import resourceService from "@/api/cmdb/resourceService";

import AlarmLabel from "@/app/components/alarm/label";

import {
  nodesToG6,
  edgesToG6,
  combosToG6,
  isVirtualNode,
  updateArrowColor,
} from "../g6Assets/utils";
import registryTopoNode from "../g6Assets/topoNode";
import registryTopoNodeCard from "../g6Assets/topoNodeCard";
import registryTopoCombo from "../g6Assets/topoCombo";
import registryTopoEdge from "../g6Assets/topoEdge";

export default {
  name: "AlarmReplay",
  components: {
    AlarmLabel,
  },

  data() {
    return {
      options: [
        { value: 2, label: "2秒" },
        { value: 4, label: "4秒" },
        { value: 6, label: "6秒" },
        { value: 8, label: "8秒" },
        { value: 10, label: "10秒" },
      ],
      alarmOptions: [
        { value: "perf", label: "性能告警" },
        { value: "trap", label: "Trap告警" },
        { value: "syslog", label: "Syslog告警" },
        { value: "ip", label: "IP告警" },
      ],
      topoData: { edges: [], combos: [], nodes: [] },
      graph: null,
      currentTime: Date.now(),
      interval: 2,
      playTimer: null,
      topologyId: "",
      play: false,
      slider: 0,
      alarmType: ["perf"],
      operate: "",
      playNextTime: "",
      form: {
        timeRange: "",
      },
      rules: {
        timeRange: [
          {
            required: true,
            message: "请选择时间",
            trigger: "change",
          },
        ],
      },
      tableConfig: {
        selectMode: false,
        tableHeight: undefined,
        refresh: {
          topics: "",
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (
            column.property == "resourceLabel" ||
            column.property == "detectorLabel"
          ) {
            return { color: "#18AFFF" };
          }
        },
        columns: [
          {
            name: "alarmLabel",
            label: "告警名称",
            width: 200,
            type: "router",
            router: { name: "alarmDetail", params: "id" },
            widthFixed: true,
          },
          {
            name: "alarmLevel",
            label: "告警等级",
            type: "template",
            enum: "monitor_detector_level",
            width: 100,
            widthFixed: true,
          },
          {
            name: "alarmType",
            label: "告警类型",
            type: "enum",
            enum: "monitor_detector_type",
            width: 100,
          },
          {
            name: "resourceLabel",
            label: "资源名称",
            width: 120,
            type: "router",
            router: {
              name: "resourceView",
              params: [
                { paramKey: "meta", key: "resourceClass" },
                { template: "resource" },
                { paramKey: "id", key: "resourceId" },
              ],
            },
            hidden: () => {
              return !this.alarmType.includes("trap");
            },
          },
          {
            name: "alarmTime",
            label: "告警时间",
            type: Date,
            width: 160,
          },
        ],
        pageNum: 1,
        pageSize: 15,
        sort: { column: "alarmTime", order: "desc" },
      },
      page: [],
      pageCopy: [],

      pickerOptions: {
        disabledDate(time) {
          const todayEnd = new Date();
          todayEnd.setHours(23, 59, 59, 999); // 设置为当天最后一刻
          return time.getTime() > todayEnd.getTime();
        },
      },
    };
  },
  watch: {
    $route(to, from) {
      const { params } = to;
      if (params.id) {
        // if (this.graph) {
        // this.graph.destroy();
        // this.graph = null;
        // }
        if (to.name === "topologyAlarmReplay") {
          this.getTopology(params.id);
        }
      }
    },

    page(newVal) {
      this.updateGraphByAlarmList(newVal);
    },
  },

  mounted() {
    const { params } = this.$route;
    this.getTopology(params.id);
  },

  beforeDestroy() {
    this.clearPlayTimer();
    // !注销带来其他问题
    // registryTopoNode({}, true);
    // registryT】opoNodeCard({}, true);
    // registryTopoCombo({}, true);
    // registryTopoEdge({}, true);
  },
  computed: {
    marks() {
      if (this.form.timeRange) {
        let key0 = +new Date(this.form.timeRange[0]);
        let key1 = this.slider;
        let key2 = +new Date(this.form.timeRange[1]);
        if (key0 === key1) {
          key1 += 1; //防止key重复，key0被覆盖
        }
        return {
          [key0]: this.timestampToDate(key0),
          [key1]: this.timestampToDate(key1),
          [key2]: this.timestampToDate(key2),
        };
      } else {
        return {};
      }
    },
  },
  methods: {
    timestampToDate(str) {
      return moment(str).format("YYYY-MM-DD HH:mm:ss");
    },
    loadPage(config) {},
    getTopology(id) {
      this.topologyId = id;
      getTopology(id).then((res) => {
        const { data, status, message } = res;
        if (status === 200) {
          const { path, params } = this.$route;
          this.$updateVisitedView({
            path,
            subTitle: `${data.label}`,
          });
          let config = data.config;
          if (!config) {
            config = {
              labelColor:
                window.localStorage.getItem("theme") === "dark"
                  ? "#ffffff"
                  : "#000000",
            };
          }
          const nodesResourceIds =
            data.elements.filter((item) => item.resourceId) || [];
          const linksResourceIds =
            data.lines.filter((item) => item.resourceId) || [];
          resourceService
            .topoPeek([...nodesResourceIds, ...linksResourceIds])
            .then((res) => {
              function rewriteObjectForLabelType(object, item) {
                const currentObj = object.find(
                  (obj) => obj.resourceId === item.id
                );
                if (!currentObj) {
                  return;
                }

                if (!currentObj.config) {
                  currentObj.config = {};
                }

                // !要复写原 currentObj.config,不要产生新的
                currentObj.config.resourceInfo = {
                  ...item,
                };

                if (item.workingState) {
                  currentObj.workingState = item.workingState;
                }

                if (item.stpStatus) {
                  currentObj.stpStatus = item.stpStatus;
                }

                // 如果是默认图片(非用户自定义)，则需要查询上级的图片资源是否更新
                if (!currentObj.config.hasImged) {
                  if (item.icon) {
                    currentObj.img = item.icon;
                  }
                }
              }

              let list = res.data;
              list = this.__washResourceIcon(list);

              const existedResourceIds = [];

              list.forEach((item) => {
                if (item.metaClass === "PhysicalLink") {
                  rewriteObjectForLabelType(data.lines, item);
                } else {
                  rewriteObjectForLabelType(data.elements, item);
                  existedResourceIds.push(item.id);
                }
              });

              // handele delete resource
              data.elements.forEach((element) => {
                let deleted = false;
                if (!isVirtualNode(element)) {
                  if (!existedResourceIds.includes(element.resourceId)) {
                    // 资源被删除
                    if (!element.config) {
                      element.config = {
                        hasDeleted: true,
                      };
                    } else {
                      element.config.hasDeleted = true;
                    }
                  }
                }
              });
            })
            .finally(() => {
              this.topoData.edges = edgesToG6(data.lines, config, this.graph, {
                AlarmLevel: this.__getTopoAlarmLevel(),
              });
              this.topoData.combos = combosToG6(data.elements, config);
              this.topoData.nodes = nodesToG6(data.elements, {
                theme: this.$$theme,
              }).map((item) => {
                item.alarmCount = 0;
                return item;
              });
              registryTopoNode({
                labelColor: config?.labelColor,
                alarmLevel: config?.alarmLevel,
                ALARMLEVEL: this.__getTopoAlarmLevel(),
                ref: this,
              });
              registryTopoNodeCard({
                labelColor: config.labelColor,
                alarmLevel: config.alarmLevel,
                ALARMLEVEL: this.__getTopoAlarmLevel(),
                theme: this.$$theme,
                ref: this,
              });
              registryTopoCombo({
                labelColor: config.labelColor,
                theme: this.$$theme,
                ref: this,
              });
              registryTopoEdge({
                labelColor: config.lineTextColor,
                alarmLevel: config.alarmLevel,
                ALARMLEVEL: this.__getTopoAlarmLevel(),
                ref: this,
              });
              this.graph = new G6.Graph({
                linkCenter: true,
                container: "mountNode", // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
                width: this.$refs.topoContainer?.clientWidth, // Number，必须，图的宽度
                height: this.$refs.topoContainer?.clientHeight, // Number，必须，图的高度

                modes: {
                  default: ["zoom-canvas", "drag-canvas"],
                },
                defaultNode: {
                  type: "topo-node",
                },
                defaultEdge: {
                  type: "topo-line",
                },
                defaultCombo: {
                  type: "topo-combo",
                  size: [200, 100], // The minimum size of the Combo
                  padding: [30, 20, 20, 20],
                  style: {
                    stroke: "#548fed",
                    fill: "#548fed",
                    fillOpacity: 0.3,
                  },
                  labelCfg: {
                    refY: 10,
                    refX: 10,
                    style: {
                      fill: "#eee",
                    },
                    position: "bottom",
                  },
                  collapsedSubstituteIcon: {
                    show: true,
                    img: "ops/api/v1/icon/download/topology_group_default",
                    width: 72,
                    height: 72,
                  },
                },
              });

              // 数据初始化
              this.graph.data(this.topoData);
              // 画布渲染
              this.graph.render();

              this.graph.fitView(20);
              this.resetTopo();
            });
        } else {
          this.$errorTip(message);
        }
        this.tableConfig.tableHeight = this.$refs.topoContainer?.clientHeight;
      });
    },

    alarmPlay() {
      this.play = !this.play;

      if (this.play) {
        let isLock = false;
        this.playTimer = setInterval(() => {
          this.playNextTime = this.currentTime + this.interval * 1000;
          this.slider = this.currentTime;
          if (this.currentTime > +new Date(this.form.timeRange[1])) {
            clearInterval(this.playTimer);
            this.play = false;
            this.playTimer = null;
            return;
          }
          if (isLock) {
            return;
          }
          isLock = true;
          alarmPlayback({
            currentTime: this.currentTime,
            playNextTime: this.playNextTime,
            rangStartTime: this.form.timeRange[0],
            rangEndTime: this.form.timeRange[1],
            topologyId: Number(this.topologyId),
            operate: null,
            alarmType: this.alarmType.join(","),
          }).then((res) => {
            if (res.status == 200) {
              this.page = res.data.alarmDataList ? res.data.alarmDataList : [];
              this.pageCopy = JSON.parse(JSON.stringify(this.page));
              this.tableConfig.total = this.page.length;
              isLock = false;
            } else {
              this.$errorTip(res.message);
              this.clearPlayTimer();
            }
          });
          this.currentTime = this.playNextTime;
        }, 1000);
      } else {
        this.clearPlayTimer({ resetSlider: false });
      }
    },

    changeOperate(type) {
      this.operate = type;
      this.play = false;
      if (this.playTimer) {
        this.clearPlayTimer({ resetSlider: false });
      }

      if (
        type === "next" &&
        this.currentTime > +new Date(this.form.timeRange[1])
      ) {
        this.$errorTip("没有更多数据了");
        this.currentTime = +new Date(this.form.timeRange[0]);
        return;
      }

      alarmPlayback({
        currentTime: this.currentTime,
        playNextTime: null,
        rangStartTime: this.form.timeRange[0],
        rangEndTime: this.form.timeRange[1],
        topologyId: Number(this.topologyId),
        operate: this.operate,
        alarmType: this.alarmType.join(","),
      }).then((res) => {
        if (res.status == 200) {
          this.resetTopo();
          const { playNextTime, alarmDataList } = res.data;
          if (playNextTime) {
            this.slider = playNextTime;
            this.currentTime = playNextTime;
          } else {
            this.$errorTip("没有更多数据了");
          }
          if (alarmDataList?.length > 0) {
            this.page = alarmDataList;
            this.pageCopy = JSON.parse(JSON.stringify(this.page));
            this.tableConfig.total = this.page.length;
          } else {
            this.page = [];
            this.pageCopy = [];
            this.tableConfig.total = 0;
          }
        } else {
          this.$errorTip(res.message);
          this.clearPlayTimer();
        }
      });
    },

    timeRangeChange(val) {
      if (val) {
        if (val[0] == val[1]) {
          this.$errorTip("时间范围不能选择同一时间点");
          this.form.timeRange = "";
          this.slider = 0;
          this.currentTime = null;
        } else {
          this.slider = +new Date(val[0]);
          this.currentTime = this.slider;
        }
      } else {
        this.slider = 0;
        this.currentTime = null;
      }
      this.clearPlayTimer();
      this.page = [];
      this.pageCopy = [];
      this.tableConfig.total = 0;
    },
    sliderChange(val) {
      let beforeDragPlay = this.play;
      if (this.playTimer) {
        clearInterval(this.playTimer);
        this.playTimer = null;
        this.play = false;
      }
      this.currentTime = val;
      this.slider = this.currentTime;
      if (beforeDragPlay) {
        let isLock = false;
        this.play = true;
        this.playTimer = setInterval(() => {
          this.playNextTime = this.currentTime + this.interval * 1000;
          this.slider = this.currentTime;
          if (this.currentTime > +new Date(this.form.timeRange[1])) {
            clearInterval(this.playTimer);
            this.play = false;
            this.playTimer = null;
            return;
          }
          if (isLock) {
            return;
          }
          isLock = true;
          alarmPlayback({
            currentTime: this.currentTime,
            playNextTime: this.playNextTime,
            rangStartTime: this.form.timeRange[0],
            rangEndTime: this.form.timeRange[1],
            topologyId: Number(this.topologyId),
            operate: null,
            alarmType: this.alarmType.join(","),
          }).then((res) => {
            if (res.status == 200) {
              this.page = res.data.alarmDataList ? res.data.alarmDataList : [];
              this.pageCopy = JSON.parse(JSON.stringify(this.page));
              this.tableConfig.total = this.page.length;
              isLock = false;
            } else {
              this.$errorTip(res.message);
              this.clearPlayTimer();
            }
          });
          this.currentTime = this.playNextTime;
        }, 1000);
      }
    },
    clearPlayTimer(params = {}) {
      const { resetSlider = true } = params;

      if (resetSlider) {
        this.slider = 0;
      }

      if (this.playTimer) {
        clearInterval(this.playTimer);
        this.playTimer = null;
        this.play = false;
      }
    },

    updateGraphByAlarmList(alarmList) {
      const resourceObj = alarmList.reduce((acc, curr) => {
        if (!acc[curr.resourceId]) {
          acc[curr.resourceId] = {
            alarmLevel: [curr.alarmLevel],
          };
        } else {
          acc[curr.resourceId].alarmLevel.push(curr.alarmLevel);
        }
        return acc;
      }, {});

      const effectResourceId = Object.keys(resourceObj);
      this.graph.getNodes().forEach((item) => {
        const model = item.getModel();
        if (effectResourceId.includes(model.resourceId?.toString())) {
          const maxLevel = Math.max(...resourceObj[model.resourceId].alarmLevel);
          console.log('maxLevel',maxLevel);
          item.update({
            alarmCount: resourceObj[model.resourceId].alarmLevel.length,
            maxLevel,
          });
        }
      });
      this.graph.getEdges().forEach((item) => {
        let model = item.getModel();
        if (effectResourceId.includes(model.resourceId?.toString())) {
        let model = item.getModel();
        const alarmCount = resourceObj[model.resourceId].alarmLevel.length;
        const maxLevel = Math.max(...resourceObj[model.resourceId].alarmLevel);
        model = updateArrowColor(model, {
          AlarmLevel: this.__getTopoAlarmLevel(),
          updateModel: {
            alarmCount,
            maxLevel,
          },
        });
          item.update({
            alarmCount,
            maxLevel,
            style: model.style
          });
        }
      });
    },

    resetTopo() {
      this.graph.getNodes().forEach((item) => {
        const model = item.getModel();
        const { config } = model;
        if (config.resourceInfo) {
          config.resourceInfo.workingState = "online";
        }
        item.update({
          maxLevel: null,
          alarmCount: 0,
          config,
        });
      });
      this.graph.getEdges().forEach((item) => {
        let model = item.getModel();
        model = updateArrowColor(model, {
          AlarmLevel: this.__getTopoAlarmLevel(),
          updateModel: {
            alarmCount: 0,
            maxLevel: null,
            workingState: "online",
            deviceOff: false,
          },
        });
        item.update({
          alarmCount: 0,
          maxLevel: null,
          workingState: "online",
          style: model.style,
        });
      });
    },
    tableSizeChange(val) {
      this.tableConfig.pageSize = val;
      this.tableConfig.pageNum = 1;
    },
    tableCurrentChange(val) {
      this.tableConfig.pageNum = val;
    },
    sortChange(sort) {
      if (!sort) {
        return;
      }
      this.orderPage(sort.column, sort.order);
    },
    orderPage(orderColName, orderRank) {
      if (this.pageCopy.length > 0) {
        this.pageCopy.sort((a, b) => {
          if (orderRank === "desc") {
            if (Number.isNaN(Number(b[orderColName]))) {
              return (b[orderColName] + "").localeCompare(a[orderColName] + "");
            } else {
              return b[orderColName] - a[orderColName];
            }
          } else {
            if (Number.isNaN(Number(a[orderColName]))) {
              return (a[orderColName] + "").localeCompare(b[orderColName] + "");
            } else {
              return a[orderColName] - b[orderColName];
            }
          }
        });
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.alarm-replay {
  height: 100%;
  display: flex;
  flex-direction: column;
  .graph-container {
    // width: calc(100% - 600px);
    // height: calc(100vh - 120px);
    height: 100%;
    flex: 1;
  }
  .play-control {
    padding: 10px 118px 20px 30px;
    border-bottom: 1px solid var(--basic-border-color);
    .replay-btn {
      line-height: 22px;
      ::v-deep i {
        display: inline-block;
        font-size: 14px !important;
        line-height: 22px;
        height: 22px !important;
        width: 22px !important;
      }
      border-color: var(--basic-border-color);
      padding: 0;
      &:hover {
        scale: 1.2;
        transition: all 0.2s;
      }
    }
    .slider {
      padding-left: 150px;
      padding-right: 150px;
      margin: 0 auto;
      ::v-deep .el-slider__runway {
        .el-slider__stop {
          background: transparent;
        }
        .el-slider__marks {
          .el-slider__marks-text {
            white-space: nowrap;
            &:first-of-type {
              margin-top: 0;
              top: 50%;
              transform: translate(-150px, -50%);
            }
            &:last-of-type {
              margin-top: 0;
              top: 50%;
              transform: translate(10px, -50%);
            }
          }
        }
      }
    }
    .play-control-header {
      display: flex;
      .play-control-item {
        display: flex;
        justify-content: flex-start;
        align-items: center;
        font-size: 14px;
        height: 32px;
        line-height: 32px;
        > label {
          font-weight: 400;
          color: var(--basic-font-color);
          margin-right: 8px;
          width: 56px;
        }
        .item-content {
          flex: 1;
          min-width: 100px;
          &.item-content-btns {
            width: 102px;
          }
        }
        &:nth-child(n + 2) {
          margin-left: 30px;
        }
      }
    }
    .play-control-footer {
    }
    .check-list {
      position: relative;
      top: 2px;
    }
  }
  .right-table-container {
    width: 682px;
    height: 100%;
    background: var(--basic-bg-color);
    display: flex;
    flex-direction: column;
  }
  .alarm-play-table {
    flex: 1;
    overflow: hidden;
  }
  .time {
    padding-left: 20px;
    padding-right: 20px;
    font-size: 12px;
    color: #666;
    display: flex;
    justify-content: space-between;
  }
  .alarm-container {
    flex: 1;
    overflow: hidden;
    display: flex;
    padding-right: 4px;
  }
  .ip-table-pagination {
    height: 41px;
    padding-top: 1px;
    padding: 0px 16px;
    display: -webkit-box;
    display: -ms-flexbox;
    display: flex;
    -webkit-box-align: center;
    -ms-flex-align: center;
    align-items: center;
    -webkit-box-pack: end;
    -ms-flex-pack: end;
    justify-content: flex-end;
  }
}
</style>
