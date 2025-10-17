import G6 from "@antv/g6";
import moment from "moment";

import { getTopology, alarmPlayback, alarmProcessBar } from "@/api/topology";
import resourceService from "@/api/cmdb/resourceService";

import AlarmLabel from "@/app/components/alarm/label";
import AlarmTimeline from "@/app/components/alarm/timeline/index.vue";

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
import EdgeTool from "../g6Class/edge.c.js";
import GraphTool from "../g6Class/graph.c";
import TimeRangeSlider from "./component/timeRangeSlider/index.vue";
import NodeTool from "../g6Class/node.c";
import { alarmPlaybackReq } from "./utils/request";

export default {
  name: "AlarmReplay",
  components: {
    AlarmLabel,
    AlarmTimeline,
    TimeRangeSlider,
  },

  data() {
    return {
      options: [
        { value: 5, label: "5秒" },
        { value: 15, label: "15秒" },
        { value: 30, label: "30秒" },
        { value: 60, label: "60秒" },
        { value: 120, label: "120秒" },
      ],
      alarmTypeOptions: [
        { value: "perf", label: "性能告警" },
        { value: "trap", label: "Trap告警" },
        { value: "syslog", label: "Syslog告警" },
        { value: "ip", label: "IP告警" },
      ],
      alarmLevelOptions: this.__getTopoAlarmLevel(),
      topoData: { edges: [], combos: [], nodes: [] },
      graph: null,
      currentTime: null,
      currentTimeIndex: 0,
      playCurrentTime: null,
      // 每10秒一个分段
      interval: 10,
      playTimer: null,
      alarmPlayNextTimer: null,
      topologyId: "",
      playing: false,
      slider: 0,
      alarmType: ["perf"],
      alarmLevel: [1, 2, 3, 4, 5],
      operate: "",
      playNextTime: "",
      form: {
        timeRange: null,
      },
      alarmList: [],
      rules: {
        timeRange: [
          {
            required: true,
            message: "请选择时间",
            trigger: "change",
          },
        ],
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
        // if (to.name === "topologyAlarmReplay") {
        //   this.getTopology(params.id);
        // }
      }
    },

    page(newVal) {
      this.updateGraphByAlarmList(newVal);
    },
    "form.timeRange"(newVal) {
      if (newVal && newVal[1]) {
        const endTime = +new Date(newVal[1]);
        if (endTime > Date.now()) {
          this.form.timeRange[1] = this.timestampToDate(Date.now());
        }
      }
      // 添加鼠标滚轮事件监听器
      this.$nextTick(() => {
        const timeScanContainer = this.$refs.timeScan;
        if (timeScanContainer) {
          timeScanContainer.addEventListener("wheel", this.handleTimeScanWheel);
        }
      });
      this.getAlarmList();
    },
  },

  mounted() {
    const { params } = this.$route;
    this.getTopology(params.id);
    this.addVisiblityListener();
  },

  beforeDestroy() {
    // this.clearPlayTimer();
    // 移除鼠标滚轮事件监听器
    const timeScanContainer = this.$refs.timeScan;
    if (timeScanContainer) {
      timeScanContainer.removeEventListener("wheel", this.handleTimeScanWheel);
    }
    this.removeVisiblityListener();
    this.pause();
    // !注销带来其他问题
    // registryTopoNode({}, true);
    // registryT】opoNodeCard({}, true);
    // registryTopoCombo({}, true);
    // registryTopoEdge({}, true);
  },
  deactivated() {
    this.pause();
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

    timeLineTotalTime() {
      // 返回秒数
      return (
        (new Date(this.form.timeRange[1]) - new Date(this.form.timeRange[0])) /
        1000
      );
    },
    timeScanStyle() {
      const total = this.timeLineTotalTime;
      const span = this.interval;
      return {
        width: (total / span) * 10 + "px",
      };
    },
  },
  methods: {
    addVisiblityListener() {
      document.addEventListener("visibilitychange", this.handleVisibilityChange);
    },
    removeVisiblityListener() {
      document.removeEventListener("visibilitychange", this.handleVisibilityChange);
    },
    // 页面不可见时暂停播放
    handleVisibilityChange() {
      if (document.visibilityState === "hidden") {
        this.pause();
      }
    },
    // 添加处理时间扫描区域滚轮事件的方法
    handleTimeScanWheel(event) {
      // 阻止默认滚动行为
      event.preventDefault();

      // 获取滚动容器
      const container = this.$refs.timeScan;

      // 根据滚轮方向调整滚动位置
      // deltaY < 0 表示向下滚动，需要向左移动
      // deltaY > 0 表示向上滚动，需要向右移动
      const span = this.timeLineTotalTime * 0.001;
      const scrollAmount = event.deltaY > 0 ? span : -span;

      // 更新滚动位置
      container.scrollLeft -= scrollAmount;
    },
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
                alarmNumCursor: "default",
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
                nodeStateStyles: {
                  selected: {
                    "node-rect-shape": {
                      fill: "rgba(0,179,254,0.6)",
                      lineWidth: 2,
                      radius: 3,
                      stroke: "#00B5FF",
                    },
                    "card-node-rect-key-shape": {
                      fill: "rgba(0,179,254,0.6)",
                      lineWidth: 2,
                      radius: 3,
                      stroke: "#00B5FF",
                    },
                    "node-terminal-rect-shape": {
                      fill: "rgba(0,179,254,0.6)",
                      lineWidth: 2,
                      radius: 3,
                      stroke: "#00B5FF",
                    },
                  },
                },
                edgeStateStyles: {
                  selected: {
                    lineWidth: 4,
                    // stroke: "#00B5FF",
                    stroke: "#66bc57",
                  },
                },
              });

              const handleParrallelEdge = new EdgeTool(this.topoData.edges);
              handleParrallelEdge.getParrallelEdge();
              handleParrallelEdge.setEdgeToParalle();
              // 数据初始化
              this.graph.data(this.topoData);
              // 画布渲染
              this.graph.render();

              const nodeTool = new NodeTool({nodes: data.elements});
              const nullXNode = nodeTool.getNullXNode();
              // nullXNode.forEach(item => {
              //   const node = graph.findById(item.id);
              //   node.hide();
              // })
              nodeTool.layoutNullPosNode(this.graph);
              nodeTool.applyGlobalConfig({ graph: this.graph, config: this.config });

              this.graph.fitView(20);
              this.resetTopo();
              const graphTool = new GraphTool(this.graph);
              if (graphTool.needAutoLayout) {
                graphTool.autoLayout({ self: this });
              }
            });
        } else {
          this.$errorTip(message);
        }
      });
    },

    // 播放
    play() {
      const valid = this.validateBeforePlayNext();
      if (!valid) {
        return;
      }
      this.playing = true;
      this.playNext();
    },

    // 暂停
    pause() {
      this.playing = false;
      this.clearAlarmPlayNextTimer();
    },

    validateBeforePlayPrevious() {
      // 校验后，返回true，false
      return true;
    },

    validateBeforePlayNext() {
      // 校验后，返回true，false
      return true;
    },

    // 播放下一次
    async playNext() {
      // 操作前，关闭自动播放
      this.clearAlarmPlayNextTimer();
      if (this.currentTime > +new Date(this.form.timeRange[1])) {
        this.$errorTip("没有更多数据了");
        this.currentTime = +new Date(this.form.timeRange[0]);
        this.clearAlarmPlayNextTimer();
        return;
      }

      const resTime = this.getIntervalTimeRange();

      // 请求下一次数据
      const params= {
        currentTime: resTime.right,
        playNextTime: null,
        rangStartTime: this.form.timeRange[0],
        rangEndTime: this.form.timeRange[1],
        topologyId: Number(this.topologyId),
        operate: 'next',
        alarmType: this.alarmType.join(","),
        alarmLevel: this.alarmLevel.map((item) => Number(item)),
      }
      const res = await alarmPlaybackReq(params);
      // ... do something
      this.handleAlarmPlaybackData(res, {type: 'next'})

      // 如果正在播放，那么需要重新开启自动播放
      if (this.playing) {
        this.startAlarmPlayNextTimer();
      }
    },

    // 播放上一次
    async playPrevious() {
      const valid = this.validateBeforePlayPrevious();
      if (!valid) {
        return;
      }

      // 操作前，关闭自动播放
      this.clearAlarmPlayNextTimer();

      const resTime = this.getIntervalTimeRange();

      // 请求上一次数据
      const params= {
        currentTime: resTime.left,
        playNextTime: null,
        rangStartTime: this.form.timeRange[0],
        rangEndTime: this.form.timeRange[1],
        topologyId: Number(this.topologyId),
        operate: 'pre',
        alarmType: this.alarmType.join(","),
        alarmLevel: this.alarmLevel.map((item) => Number(item)),
      }
      const res = await alarmPlaybackReq(params);
      // ... do something
      this.handleAlarmPlaybackData(res, {type: 'pre'})

      // 如果正在播放，那么需要重新开启自动播放
      if (this.playing) {
        this.startAlarmPlayNextTimer();
      }
    },

    // timerange变化时第一次请求告警列表
    async getFirstAlarmWhenTimeRangeChange() {
      this.currentTime = +new Date(this.form.timeRange[0]);
      const params= {
        currentTime: this.playCurrentTime || this.currentTime,
        playNextTime: this.playCurrentTime || this.currentTime,
        rangStartTime: this.form.timeRange[0],
        rangEndTime: this.form.timeRange[1],
        topologyId: Number(this.topologyId),
        operate: null,
        alarmType: this.alarmType.join(","),
        alarmLevel: this.alarmLevel.map((item) => Number(item)),
      }
      const res = await alarmPlaybackReq(params);
      // ... do something
      this.handleAlarmPlaybackData(res, { init: true })
    },

    alarmPlayNext() {
      if (this.playing === false) {
        this.changeOperate("next");
      }
      this.playing = !this.playing;
      this.clearAlarmPlayNextTimer();
      this.alarmPlayNextTimer = setInterval(() => {
        this.changeOperate("next", { playMode: "auto" });
      }, 5000);
    },

    changeOperate(type, options) {
      this.operate = type;
      // 说明是手动，那么需要关闭自动播放
      if (options?.playMode !== "auto") {
        this.clearAlarmPlayNextTimer();
      }
      // if (this.playTimer) {
      //   this.clearPlayTimer({ resetSlider: false });
      // }

      if (this.currentTime === null) {
        this.currentTime = +new Date(this.form.timeRange[0]);
      }

      if (
        type === "next" &&
        this.currentTime > +new Date(this.form.timeRange[1])
      ) {
        this.$errorTip("没有更多数据了");
        this.currentTime = +new Date(this.form.timeRange[0]);
        this.clearAlarmPlayNextTimer();
        return;
      }

      alarmPlayback({
        currentTime: this.playCurrentTime || this.currentTime,
        playNextTime: null,
        rangStartTime: this.form.timeRange[0],
        rangEndTime: this.form.timeRange[1],
        topologyId: Number(this.topologyId),
        operate: this.operate,
        alarmType: this.alarmType.join(","),
        alarmLevel: this.alarmLevel.map((item) => Number(item)),
      }).then((res) => {
        if (res.status == 200) {
          this.resetTopo();
          const { playNextTime, alarmDataList } = res.data;
          if (playNextTime) {
            // this.slider = playNextTime;
            // 取整下一个间隔的起点
            const startTime = new Date(this.form.timeRange[0]).getTime();
            // next

            const currentTimeIndex = Math.floor(
              (playNextTime - startTime) / 1000 / this.interval
            );
            let nextTime = 0;
            if (type === "next") {
              nextTime =
                startTime +
                currentTimeIndex * this.interval * 1000 +
                (this.interval - 1) * 1000;
            }
            // pre
            if (type === "pre") {
              nextTime = startTime + currentTimeIndex * this.interval * 1000;
            }

            // 这个值是给服务端交互用的
            this.playCurrentTime = nextTime;
            // 这个值是用来给前端显示定位播放轴用的
            this.currentTime = playNextTime;
          } else {
            if (!options?.init) {
              this.$errorTip("没有更多数据了");
            }
            this.clearAlarmPlayNextTimer();
          }
          if (alarmDataList?.length > 0) {
            this.page = alarmDataList;
            this.pageCopy = JSON.parse(JSON.stringify(this.page));
          } else {
            this.page = [];
            this.pageCopy = [];
          }
        } else {
          this.$errorTip(res.message);
          // this.clearPlayTimer();
        }
      });
    },

    handleAlarmPlaybackData(res, options) {
      if (res.status == 200) {
        this.resetTopo();
        const { playNextTime, alarmDataList } = res.data;
        if (playNextTime) {
          // this.slider = playNextTime;
          // 取整下一个间隔的起点
          const startTime = new Date(this.form.timeRange[0]).getTime();
          // next

          this.currentTimeIndex = Math.floor(
            (playNextTime - startTime) / 1000 / this.interval
          );
          console.log(`☢️ ~ handleAlarmPlaybackData ~ this.currentTimeIndex:`, this.currentTimeIndex)
          let nextTime = null;
          if (options.type === "next") {
            nextTime =
              startTime +
              this.currentTimeIndex * this.interval * 1000 +
              (this.interval - 1) * 1000;
          }
          // pre
          if (options.type === "pre") {
            nextTime = startTime + this.currentTimeIndex * this.interval * 1000;
          }

          // 这个值是给服务端交互用的
          this.playCurrentTime = nextTime;
          // 这个值是用来给前端显示定位播放轴用的
          this.currentTime = playNextTime;
        } else {
          if (!options?.init) {
            this.$errorTip("没有更多数据了");
          }
          this.clearAlarmPlayNextTimer();
        }
        if (alarmDataList?.length > 0) {
          this.page = alarmDataList;
          this.pageCopy = JSON.parse(JSON.stringify(this.page));
        } else {
          this.page = [];
          this.pageCopy = [];
        }
      } else {
        this.$errorTip(res.message);
        // this.clearPlayTimer();
      }
    },

    getIntervalTimeRange() {
      // 取整下一个间隔的起点
      const startTime = new Date(this.form.timeRange[0]).getTime();
      // next
      let nextTime = null;
      return {
        left: startTime + this.currentTimeIndex * this.interval * 1000,
        right: startTime + this.currentTimeIndex * this.interval * 1000 + (this.interval - 1) * 1000,
      }
    },

    timeRangeChange(val) {
      if (val) {
        if (val[0] == val[1]) {
          this.$errorTip("时间范围不能选择同一时间点");
          this.form.timeRange = "";
          this.slider = 0;
          this.currentTime = null;
          this.currentTimeIndex = 0;
        } else {
          this.slider = +new Date(val[0]);
          this.currentTime = this.slider;
          this.playCurrentTime = null;
        }
      } else {
        // 播放结束
        this.pause();
        // 清空选中状态
        this.clearSelectedState();
        this.slider = 0;
        this.currentTime = null;
        this.currentTimeIndex = 0;
      }
      // this.clearPlayTimer();
      this.page = [];
      this.pageCopy = [];
    },
    // sliderChange(val) {
    //   let beforeDragPlay = this.playing;
    //   if (this.playTimer) {
    //     clearInterval(this.playTimer);
    //     this.playTimer = null;
    //     this.playing = false;
    //   }
    //   this.currentTime = val;
    //   this.slider = this.currentTime;
    //   if (beforeDragPlay) {
    //     let isLock = false;
    //     this.playing = true;
    //     this.playTimer = setInterval(() => {
    //       this.playNextTime = this.currentTime + this.interval * 1000;
    //       this.slider = this.currentTime;
    //       if (this.currentTime > +new Date(this.form.timeRange[1])) {
    //         clearInterval(this.playTimer);
    //         this.playing = false;
    //         this.playTimer = null;
    //         return;
    //       }
    //       if (isLock) {
    //         return;
    //       }
    //       isLock = true;
    //       alarmPlayback({
    //         currentTime: this.currentTime,
    //         playNextTime: this.playNextTime,
    //         rangStartTime: this.form.timeRange[0],
    //         rangEndTime: this.form.timeRange[1],
    //         topologyId: Number(this.topologyId),
    //         operate: null,
    //         alarmType: this.alarmType.join(","),
    //       }).then((res) => {
    //         if (res.status == 200) {
    //           this.page = res.data.alarmDataList ? res.data.alarmDataList : [];
    //           this.pageCopy = JSON.parse(JSON.stringify(this.page));
    //           isLock = false;
    //         } else {
    //           this.$errorTip(res.message);
    //           this.clearPlayTimer();
    //         }
    //       });
    //       this.currentTime = this.playNextTime;
    //     }, 1000);
    //   }
    // },
    // clearPlayTimer(params = {}) {
    //   const { resetSlider = true } = params;

    //   if (resetSlider) {
    //     this.slider = 0;
    //   }

    //   if (this.playTimer) {
    //     clearInterval(this.playTimer);
    //     this.playTimer = null;
    //     this.playing = false;
    //   }
    // },

    startAlarmPlayNextTimer() {
      this.alarmPlayNextTimer = setTimeout(() => {
        this.playNext();
      }, 5000);
    },

    clearAlarmPlayNextTimer() {
      if (this.alarmPlayNextTimer) {
        clearInterval(this.alarmPlayNextTimer);
        this.alarmPlayNextTimer = null;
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
          const maxLevel = Math.max(
            ...resourceObj[model.resourceId].alarmLevel
          );
          item.update({
            alarmCount: resourceObj[model.resourceId].alarmLevel.length,
            maxLevel,
          });
        } else {
          item.update({
            alarmCount: 0,
            maxLevel: 0,
          });
        }
      });
      this.graph.getEdges().forEach((item) => {
        let model = item.getModel();
        if (effectResourceId.includes(model.resourceId?.toString())) {
          let model = item.getModel();
          const alarmCount = resourceObj[model.resourceId].alarmLevel.length;
          const maxLevel = Math.max(
            ...resourceObj[model.resourceId].alarmLevel
          );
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
            style: model.style,
          });
        } else {
          model = updateArrowColor(model, {
            AlarmLevel: this.__getTopoAlarmLevel(),
            updateModel: {
              alarmCount: 0,
              maxLevel: 0,
            },
          });
          item.update({
            alarmCount: 0,
            maxLevel: 0,
            style: model.style,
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
    rangeChange(val) {
      this.currentTime = val.currentTime;
      // rangeChange 是有用户触发的，意味着下一次的playCurrentTime 失效了，所以要清空
      this.playCurrentTime = null;
      alarmPlayback({
        currentTime: this.currentTime + (this.interval - 1) * 1000,
        playNextTime: this.currentTime + (this.interval - 1) * 1000,
        rangStartTime: this.form.timeRange[0],
        rangEndTime: this.form.timeRange[1],
        topologyId: Number(this.topologyId),
        operate: null,
        alarmType: this.alarmType.join(","),
        alarmLevel: this.alarmLevel.map((item) => Number(item)),
      }).then((res) => {
        if (res.status == 200) {
          this.page = res.data.alarmDataList ? res.data.alarmDataList : [];
          this.pageCopy = JSON.parse(JSON.stringify(this.page));
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    getAlarmList() {
      if (!this.form.timeRange) {
        return;
      }
      alarmProcessBar({
        rangStartTime: this.form.timeRange[0],
        rangEndTime: this.form.timeRange[1],
        topologyId: this.topologyId,
        alarmType: this.alarmType.join(","),
        alarmLevel: this.alarmLevel.map((item) => Number(item)),
      }).then((res) => {
        const alarmList = res.data;
        this.alarmList = alarmList.map((item) => {
          if (item.recoverTime === null) {
            item.recoverTime = new Date(this.form.timeRange[1]) + 1000;
          }
          return {
            ...item,
            alarmTime: moment(item.alarmTime).format("YYYY-MM-DD HH:mm:ss"),
            recoverTime: moment(item.recoverTime).format("YYYY-MM-DD HH:mm:ss"),
          };
        });
      });

      // this.changeOperate(null, { init: true });
      this.getFirstAlarmWhenTimeRangeChange();
    },
    // 清空选中状态
    clearSelectedState() {
      this.graph.getNodes().forEach((item) => {
        item.setState("selected", false);
      });
      this.graph.getEdges().forEach((item) => {
        item.setState("selected", false);
      });
    },
    alarmClick(alarmItem) {
      this.graph.getNodes().forEach((item) => {
        let model = item.getModel();
        if (model.resourceId === alarmItem.resourceId) {
          item.setState("selected", true);
          this.graph.focusItem(item, true, {
            easing: "easeCubic",
            duration: 200,
          });
        } else {
          item.setState("selected", false);
        }
      });
      this.graph.getEdges().forEach((item) => {
        let model = item.getModel();
        if (model.resourceId === alarmItem.resourceId) {
          item.setState("selected", true);
          this.graph.focusItem(item, true, {
            easing: "easeCubic",
            duration: 200,
          });
        } else {
          item.setState("selected", false);
        }
      });
    },
  },
};
