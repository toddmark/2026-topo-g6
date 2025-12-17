import G6 from "@antv/g6";
import { defaultComboPadding } from "@/app/monitor/topology/rightAttrBox/utils/constant";
import { filterTopoDataBySelection } from "../utils/graph";
import { globalConfigApplyElement } from "@/app/monitor/topology/g6Assets/utils";
import {
  getTopoNodeData,
  getTopoLineData,
} from "@/app/monitor/topology/config";
import { calculateNodePositions } from "@/app/monitor/topology/g6Class/utils/node.c.util";
import eventMixin from "./event";
import EdgeTool from "@/app/monitor/topology/g6Class/edgeClass/edge.c";
import { LLDP_STATE } from "../utils/constant";

export default {
  name: "TopoCanvas",
  mixins: [eventMixin],
  inject: {
    graph: { default: null },
    topoConfig: { default: () => {} },
    topologyId: { default: "" },
  },
  data() {
    return {
      lldpGraph: null,
    };
  },
  computed: {
    topoData() {
      return this.getComputedTopoData(this.graph);
    },
    getLldpGraph() {
      // 返回当前lldpGraph实例，确保每次获取的都是最新的
      return this.lldpGraph;
    },
  },
  mounted() {
    this.initGraph();
  },
  beforeDestroy() {
    if (this.lldpGraph) {
      this.lldpGraph.destroy();
      this.lldpGraph = null;
    }
    if (this.minimap) {
      this.minimap.destroy();
      this.minimap = null;
    }
  },
  methods: {
    getParentSize() {
      const parent = this.$refs.graphContainer;
      return {
        width: parent.clientWidth,
        height: parent.clientHeight,
      };
    },
    initGraph() {
      // 确保每次都创建新的graph实例，避免使用已销毁的实例
      if (!this.graph) {
        return;
      }
      const adjustSize = this.getParentSize();
      this.minimap = new G6.Minimap({
        size: [200, 150],
        className: "lldp-topo-tools-minimap",
      });
      let plugins = [this.minimap];
      // 创建新的G6.Graph实例
      this.lldpGraph = new G6.Graph({
        container: "lldpGraph", // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
        width: adjustSize.width, // Number，必须，图的宽度
        height: adjustSize.height, // Number，必须，图的高度

        groupByTypes: false,
        linkCenter: true,
        modes: {
          default: [
            {
              type: "zoom-canvas",
              enableOptimize: this.topoData.nodes.length > 50,
              shouldBegin: () => {
                return true;
              },
            },
            {
              type: "drag-canvas",
              enableOptimize: this.topoData.nodes.length > 50,
              shouldBegin: () => {
                return true;
              },
            },
            "drag-node",
            "brush-select",
            "click-select",
          ],
        },
        defaultNode: {
          type: "topo-node",
        },
        defaultEdge: {
          type: "topo-line",
          labelCfg: { refY: 0 },
          style: {
            lineAppendWidth: 16,
            stroke: "#66bc57",
            lineWidth: 2,
            //   endArrow: { path: G6.Arrow.triangle(10, 20, 25), d: 0 },
            //   startArrow: { path: G6.Arrow.triangle(10, 20, 25), d: 0 },
          },
          labelCfg: {
            style: {
              fontFamily: "Microsoft YaHei", //  解决残影
            },
          },
        },
        defaultCombo: {
          type: "topo-combo",
          size: [30, 30],
          padding: defaultComboPadding,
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
            img: "/static/images/topo/topology_group_default.svg",
            width: 72,
            height: 72,
          },
        },
        comboStateStyles: {
          dragenter: {
            lineWidth: 4,
            stroke: "#FE9797",
          },
          selected: {
            fill: "rgba(0,179,254,0.6)",
            lineWidth: 1,
            radius: 3,
            // stroke: "#00B5FF",
            stroke: "#66bc57",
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

        plugins,
      });
      this.lldpGraph.data(this.topoData);

      this.lldpGraph.render();
      this.lldpGraph.zoomTo(1);
      this.lldpGraph.fitCenter();
      // 初始化事件监听
      this.initEventListeners();
    },

    getComputedTopoData(graph) {
      // 如果当前graph中有被选中的节点，那么返回选中的节点和它的一度节点，以及它们之间的边
      // 如果没有，那么返回当前拓扑图
      if (!graph) {
        return;
      }

      // 调用抽象的计算规则方法
      return filterTopoDataBySelection(graph);
    },
    fullscreen() {
      const mountedDom = document.getElementById("lldpGraph");
      mountedDom.requestFullscreen();
      setTimeout(() => {
        const body = document.body;
        this.lldpGraph.changeSize(body.clientWidth, body.clientHeight);
      }, 100);
    },
    addElement({ elements, topologyId }) {
      if (!elements || elements.length === 0) {
        return;
      }
      const viewPortCenterPoint = this.lldpGraph.getViewPortCenterPoint();
      const existingNodes = this.lldpGraph
        .getNodes()
        .map((item) => item.getModel());
      const newElements = [];
      elements = this.__washResourceIcon(elements);
      elements.forEach((item) => {
        const formatModel = {
          _data: item,
          lldpState: LLDP_STATE.ADD_DEVICE,
          resourceId: item.id,
          ip: item.ip,
          label: item.label,
          resourceClass: item.metaClass,
          metaClass: item.metaClass,
          monitorStatus: item.monitorStatus,
          img: item.icon,
          config: {
            resourceInfo: {
              ip: item.ip,
              label: item.label,
            },
          },
        };
        let model = getTopoNodeData({ nodeParams: formatModel });
        model = globalConfigApplyElement(model, this.topoConfig);
        newElements.push(model);

        this.lldpGraph.addItem("node", model);
      });

      const newPos = calculateNodePositions(newElements, existingNodes, {
        startX: viewPortCenterPoint.x,
        startY: viewPortCenterPoint.y,
        spacing: 150,
        nodeSize: 100,
        rowHeight: 100,
      });

      newPos.forEach((node) => {
        const existNode = this.lldpGraph.findById(node.id);
        if (existNode) {
          existNode.update({
            x: node.x,
            y: node.y,
          });
        }
      });
    },

    changeLLDPState({ model, formatModel }) {
      if (!model.resourceClass) {
        formatModel.lldpState = LLDP_STATE.ADD_DEVICE;
      }
      return formatModel;
    },

    /**
     * 处理拓扑线数据
     * @param {Object} formatModel - 格式化后的模型
     * @param {Object} item - 原始数据项
     * @returns {Object} 处理后的拓扑线模型
     */
    processTopoLineData({ formatModel, item }) {
      let model = getTopoLineData({ lineParams: formatModel });
      model = globalConfigApplyElement(model, this.topoConfig);
      if (!model.config?.linkLabelType?.includes("port")) {
        model.config.linkLabelType.push("port");
      }
      if (!model.config.resourceInfo) {
        model.config.resourceInfo = {
          fromPortAbbr: item.fromPortAbbr,
          toPortAbbr: item.toPortAbbr,
        };
      } else {
        model.config.resourceInfo.fromPortAbbr = item.fromPortAbbr;
        model.config.resourceInfo.toPortAbbr = item.toPortAbbr;
      }
      return model;
    },

    addLine({ elements, topologyId }) {
      if (!elements || elements.length === 0) {
        return;
      }
      elements.forEach((item) => {
        // console.log("🤖 item", item);
        if (item.linkCurrent === "change") {
          // change 代表已经存在，不需要新增链路
          const edge = this.lldpGraph.find("edge", (edge) => {
            return edge.getModel().resourceId == item.id;
          });
          // 链路存在于 graph 中，但不一定存在于 lldpGraph 中
          if (edge) {
            edge.update({
              lldpState: LLDP_STATE.CHANGE_LINK,
              _data: item,
            });
          }
          // 跳过本次循环，进入下一次
          return;
        }
        const formatModel = {
          _data: item,
          lldpState: item.linkCurrent,
          source: item.source,
          target: item.target,
        };

        if (item.fromId) {
          const sourceNode = this.lldpGraph.find("node", (node) => {
            return node.getModel().resourceId == item.fromId;
          });

          if (sourceNode) {
            formatModel.source = sourceNode.getModel().id;
            this.changeLLDPState({ model: sourceNode.getModel(), formatModel });
          } else {
            // 说明该关系链路的端点不在此 lldp 拓扑 中，过滤该链路
            return;
          }
        }
        if (item.toId) {
          const targetNode = this.lldpGraph.find("node", (node) => {
            return node.getModel().resourceId == item.toId;
          });
          if (targetNode) {
            formatModel.target = targetNode.getModel().id;
            this.changeLLDPState({ model: targetNode.getModel(), formatModel });
          } else {
            // 说明该关系链路的端点不在此 lldp 拓扑 中，过滤该链路
            return;
          }
        }
        const model = this.processTopoLineData({ formatModel, item });

        this.lldpGraph.addItem("edge", model);
      });
      const edges = this.lldpGraph.getEdges().map((item) => item.getModel());
      const handleParrallelEdge = new EdgeTool(edges);
      handleParrallelEdge.setEdgeToParalle();
      // 数据已经更新，刷新视图
      this.lldpGraph.getEdges().map((item) => {
        item.update({});
      });

      this.lldpGraph.fitView(20);
    },
  },
};
