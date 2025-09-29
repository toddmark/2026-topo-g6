import G6 from "@antv/g6";
import moment from "moment";

import { getTopology, alarmPlayback } from "@/api/topology";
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
      currentTime: Date.now(),
      // 每10秒一个分段
      interval: 10,
      playTimer: null,
      topologyId: "",
      play: false,
      slider: 0,
      alarmType: ["perf"],
      alarmLevel: [""],
      operate: "",
      playNextTime: "",
      form: {
        timeRange: [],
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
        if (to.name === "topologyAlarmReplay") {
          this.getTopology(params.id);
        }
      }
    },

    page(newVal) {
      this.updateGraphByAlarmList(newVal);
    },
    "form.timeRange"(newVal) {
      // 添加鼠标滚轮事件监听器
      this.$nextTick(() => {
        const timeScanContainer = this.$refs.timeScan;
        if (timeScanContainer) {
          timeScanContainer.addEventListener("wheel", this.handleTimeScanWheel);
        }
      });
      this.getAlarmList();
    }
  },

  mounted() {
    const { params } = this.$route;
    this.getTopology(params.id);
  },

  beforeDestroy() {
    this.clearPlayTimer();
    // 移除鼠标滚轮事件监听器
    const timeScanContainer = this.$refs.timeScan;
    if (timeScanContainer) {
      timeScanContainer.removeEventListener("wheel", this.handleTimeScanWheel);
    }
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
        width: total / span * 10 + "px",
      };
    },
  },
  methods: {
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

              const handleParrallelEdge = new EdgeTool(this.topoData.edges);
              handleParrallelEdge.getParrallelEdge();
              handleParrallelEdge.setEdgeToParalle();
              // 数据初始化
              this.graph.data(this.topoData);
              // 画布渲染
              this.graph.render();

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
          } else {
            this.page = [];
            this.pageCopy = [];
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
    },
    getAlarmList() {
      const alarmList = [
  {"alarmTime": "2025-09-26 00:02:15", "recoverTime": "2025-09-26 00:05:33", "alarmLevel": 3},
  {"alarmTime": "2025-09-26 10:05:47", "recoverTime": "2025-09-26 10:18:22", "alarmLevel": 5},
  {"alarmTime": "2025-09-26 10:28:09", "recoverTime": "2025-09-26 10:40:19", "alarmLevel": 2},
  {"alarmTime": "2025-09-26 10:50:36", "recoverTime": "2025-09-26 10:59:44", "alarmLevel": 1},
  {"alarmTime": "2025-09-26 10:12:18", "recoverTime": "2025-09-26 10:25:50", "alarmLevel": 4},
  {"alarmTime": "2025-09-26 10:35:22", "recoverTime": "2025-09-26 10:48:17", "alarmLevel": 3},
  {"alarmTime": "2025-09-26 10:02:33", "recoverTime": "2025-09-26 10:15:08", "alarmLevel": 5},
  {"alarmTime": "2025-09-26 10:46:55", "recoverTime": "2025-09-26 10:58:29", "alarmLevel": 2},
  {"alarmTime": "2025-09-26 10:18:40", "recoverTime": "2025-09-26 10:30:15", "alarmLevel": 1},
  {"alarmTime": "2025-09-26 10:32:03", "recoverTime": "2025-09-26 10:44:37", "alarmLevel": 4},
  {"alarmTime": "2025-09-26 10:08:19", "recoverTime": "2025-09-26 10:20:52", "alarmLevel": 3},
  {"alarmTime": "2025-09-26 10:52:10", "recoverTime": "2025-09-26 10:59:18", "alarmLevel": 5},
  {"alarmTime": "2025-09-26 10:22:27", "recoverTime": "2025-09-26 10:34:45", "alarmLevel": 2},
  {"alarmTime": "2025-09-26 10:40:57", "recoverTime": "2025-09-26 10:52:33", "alarmLevel": 1},
  {"alarmTime": "2025-09-26 10:15:26", "recoverTime": "2025-09-26 10:27:09", "alarmLevel": 4},
  {"alarmTime": "2025-09-26 10:38:12", "recoverTime": "2025-09-26 10:50:47", "alarmLevel": 3},
  {"alarmTime": "2025-09-26 10:06:59", "recoverTime": "2025-09-26 10:18:35", "alarmLevel": 5},
  {"alarmTime": "2025-09-26 10:25:40", "recoverTime": "2025-09-26 10:37:22", "alarmLevel": 2},
  {"alarmTime": "2025-09-26 10:44:05", "recoverTime": "2025-09-26 10:56:19", "alarmLevel": 1},
  {"alarmTime": "2025-09-26 10:10:33", "recoverTime": "2025-09-26 10:22:18", "alarmLevel": 4},
  {"alarmTime": "2025-09-26 10:30:18", "recoverTime": "2025-09-26 10:42:53", "alarmLevel": 3},
  {"alarmTime": "2025-09-26 10:54:22", "recoverTime": "2025-09-26 10:59:55", "alarmLevel": 5},
  {"alarmTime": "2025-09-26 10:16:55", "recoverTime": "2025-09-26 10:28:33", "alarmLevel": 2},
  {"alarmTime": "2025-09-26 10:48:36", "recoverTime": "2025-09-26 10:59:21", "alarmLevel": 1},
  {"alarmTime": "2025-09-26 10:04:11", "recoverTime": "2025-09-26 10:16:47", "alarmLevel": 4},
  {"alarmTime": "2025-09-26 10:34:28", "recoverTime": "2025-09-26 10:46:09", "alarmLevel": 3},
  {"alarmTime": "2025-09-26 10:12:50", "recoverTime": "2025-09-26 10:24:37", "alarmLevel": 5},
  {"alarmTime": "2025-09-26 10:20:42", "recoverTime": "2025-09-26 10:32:15", "alarmLevel": 2},
  {"alarmTime": "2025-09-26 10:41:08", "recoverTime": "2025-09-26 10:53:29", "alarmLevel": 1},
  {"alarmTime": "2025-09-26 10:09:33", "recoverTime": "2025-09-26 10:21:12", "alarmLevel": 4},
  {"alarmTime": "2025-09-26 10:36:18", "recoverTime": "2025-09-26 10:48:53", "alarmLevel": 3},
  {"alarmTime": "2025-09-26 10:51:22", "recoverTime": "2025-09-26 10:58:47", "alarmLevel": 5},
  {"alarmTime": "2025-09-26 10:14:55", "recoverTime": "2025-09-26 10:26:33", "alarmLevel": 2},
  {"alarmTime": "2025-09-26 10:45:36", "recoverTime": "2025-09-26 10:57:21", "alarmLevel": 1},
  {"alarmTime": "2025-09-26 10:07:11", "recoverTime": "2025-09-26 10:19:47", "alarmLevel": 4},
  {"alarmTime": "2025-09-26 10:32:28", "recoverTime": "2025-09-26 10:44:09", "alarmLevel": 3},
  {"alarmTime": "2025-09-26 10:11:50", "recoverTime": "2025-09-26 10:23:37", "alarmLevel": 5},
  {"alarmTime": "2025-09-26 10:24:42", "recoverTime": "2025-09-26 10:36:15", "alarmLevel": 2},
  {"alarmTime": "2025-09-26 10:43:08", "recoverTime": "2025-09-26 10:55:29", "alarmLevel": 1},
  {"alarmTime": "2025-09-26 10:05:33", "recoverTime": "2025-09-26 10:17:12", "alarmLevel": 4},
  {"alarmTime": "2025-09-26 10:37:18", "recoverTime": "2025-09-26 10:49:53", "alarmLevel": 3},
  {"alarmTime": "2025-09-26 10:53:22", "recoverTime": "2025-09-26 10:59:47", "alarmLevel": 5},
  {"alarmTime": "2025-09-26 10:13:55", "recoverTime": "2025-09-26 10:25:33", "alarmLevel": 2},
  {"alarmTime": "2025-09-26 10:47:36", "recoverTime": "2025-09-26 10:59:21", "alarmLevel": 1},
  {"alarmTime": "2025-09-26 10:03:11", "recoverTime": "2025-09-26 10:15:47", "alarmLevel": 4},
  {"alarmTime": "2025-09-26 10:33:28", "recoverTime": "2025-09-26 10:45:09", "alarmLevel": 3},
  {"alarmTime": "2025-09-26 10:10:50", "recoverTime": "2025-09-26 10:22:37", "alarmLevel": 5},
  {"alarmTime": "2025-09-26 10:21:42", "recoverTime": "2025-09-26 10:33:15", "alarmLevel": 2},
  {"alarmTime": "2025-09-26 10:40:08", "recoverTime": "2025-09-26 10:52:29", "alarmLevel": 1},
  {"alarmTime": "2025-09-26 10:08:33", "recoverTime": "2025-09-26 10:20:12", "alarmLevel": 4}
]
      setTimeout(() => {
        this.alarmList = alarmList;
      }, 1000)
    }
  },
};
