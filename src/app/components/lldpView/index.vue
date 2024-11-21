<template>
  <fragment>
    <hite-dialog
      class="common-dialog lldpview-dialog"
      key="downLinkDialog"
      :visible.sync="topoToolVisible"
      title="LLDP视图"
      width="80%"
      top="7vh"
      :show-close="true"
      @close="dialogCloseHandler"
    >
      <div class="dialog-wrapper" ref="lldpContainer" v-loading="topoToolLoading">
        <lldpTopoTool
          ref="topoTool"
          @lldpToolsClick="lldpToolsClick"
          v-bind="$attrs"
          :topoConfig="config"
          :topologyId="topologyId"
          :alarmLevel="alarmLevel"
          :isSubnet="isSubnet"
          @exportLLDPView="exportLLDPView"
          @refreshTopo="refreshTopo"
          :lldpTopoData="lldpTopoData"
          :graph="graph"
          v-if="graph"
        />
        <div
          class="topo-graph" style="position: relative; width: 100%; height: calc(100% - 40px); overflow: hidden;"
        >
          <div class="llpd-topo-tooltip" ref="llpdTopoTooltip"></div>
          <div ref="mountNode" class="mount-node" :id="mountNodeId"></div>
          <div
            id="llpdTopoToolsMinimap"
            class="llpd-topo-tools-minimap"
            ref="llpdTopoToolsMinimap"
          ></div>
        </div>
      </div>
      <err-notice ref="errNotice"></err-notice>
    </hite-dialog>
  </fragment>
</template>
<script>
import G6 from "@antv/g6";
import lldpTopoTool from "@/app/components/lldpView/componnets/lldpTopoTool.vue";
import resourceService from "@/api/cmdb/resourceService";
import alarmService from "@/api/monitor/alarmService";
import errNotice from "@/app/home/components/err-notice/index.vue";
import { linkLabelOptions, nodeLabelOptions } from "@/app/components/lldpView/config/constant.js";
import {
  getTopology,
  alarmStatistic,
  exportLLDPView,
  getLLDPView
} from "@/api/topology";
import tooltip from "@/app/components/lldpView/asserts/tooltip.js";
import {
  lldpNodesToG6,
  nodesToG6,
  lldpEdgesToG6,
  edgesToG6,
  combosToG6,
  isFloatImgById,
  isVirtualNode,
  renderHull,
  getLldpNodeId,
  getLldpEdgeId
} from "@/app/components/lldpView/asserts/utils.js";
import { lldpNodeData } from "@/app/components/lldpView/config/constant.js"
// mixins
import lldpToolEvent from "@/app/components/lldpView/mixins/lldpToolEvent.js";
import lldpTopoEvent from "@/app/components/lldpView/mixins/lldpTopoEvent.js";
import lldpContextmenu from "@/app/components/lldpView/mixins/contextmenu/index.js";
import registryLldpNode from "@/app/components/lldpView/asserts/lldpNode";
import registryTopoNode from "@/app/components/lldpView/asserts/topoNode";
import registryTopoNodeCard from "@/app/components/lldpView/asserts/topoNodeCard";
import registryTopoCombo from "@/app/components/lldpView/asserts/topoCombo";
import registryTopoEdge from "@/app/components/lldpView/asserts/topoEdge";
import {debounce} from "lodash";

const originConfigInit = {
  canvasX: 0,
  canvasY: 0,
  zoom: 1,
  backgroundSet: {
    usePureColor: false,
    color: "#eee",
    bgImg: "",
    floatImg: { img: "" },
    bgStyle: "",
  },
  labelColor: "#000000",
  lineTextColor: "#000000",
  eagleEye: true,
  name: "",
  nodeStyle: "normal" || "card",
  alarmLevel: 0,
};

export default {
  name: "DownLinkDialog",
  mixins: [lldpToolEvent, lldpTopoEvent, lldpContextmenu],
  components: { lldpTopoTool, errNotice },
  props: {
    topologyId: {
      type: [Number, String],
      default: "",
    },
    topoRef: {},
    topoConfig: {}
  },
  mounted() {
    if (!this.resizeObserver) {
      this.resizeObserver = new ResizeObserver(items => {
        items.forEach(() => {
          this.resizeGraph()
        })
      });
      this.$nextTick(() => {
        if (!this.$refs.lldpContainer) return;
        this.resizeObserver.observe(this.$refs.lldpContainer);
      })
    }
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  },
  data() {
    return {
      graph: null,
      graphTitle: "LLDP视图",
      config: { ...originConfigInit, ...this.topoConfig },
      topoData: { edges: [], combos: [], nodes: [] },
      // lldpTopoData: { nodesObj: {}, edgesObj: {} },
      lldpTopoData: {nodes: [], edges: []},
      noDiscoveryTopoLines: [],
      mountNodeId: this.topologyId
        ? `mountNode-${this.topologyId}`
        : "mountNode",
      deleteElementIds: [],
      deleteLineIds: [],
      alarmLevel: this.__getTopoAlarmLevel(),
      isSubnet: false,
      topoToolVisible: true,
      topoToolLoading: false,
      isHover: false,
      timer: null,
      resizeObserver:null,
      lldpNodeKeys: [],
      isRefreshTopo: false
    };
  },
  created() {
    this.topoToolLoading = true;
    this.init()
  },
  methods: {
    async init() {
      this.deletedNodes = [];
      await this.getTopologyData(this.topologyId)
      this.topoToolLoading = false;
    },
    async getTopologyData(id) {
      this.graphTitle = "_LLDP视图__" + new Date().toLocaleString();
      const { data, status, message } = await getTopology(id);

      if (!data) {
        this.$refs.errNotice.open("拓扑图已被删除");
        return;
      } else {
        this.$refs.errNotice.close();
      }
      data.elements && data.elements.forEach(ele => {
        if(!ele.config) {
          ele.config = {}
        }
        ele.config.nodeLabelType = this.topoConfig.nodeLabelType
      })
      data.lines && data.lines.forEach(line => {
        if(!line.config) {
          line.config = {}
        }
        line.config.linkLabelType = this.topoConfig.linkLabelType
      })
      this.lldpTopoData = {nodes: [], edges: []}
      this.noDiscoveryTopoLines = []
      const { data: lldpData, status: lldpStatus, message: lldpMessage} = await getLLDPView(id)
      if (lldpStatus == 200) {
        if(lldpData) {
          this.noDiscoveryTopoLines = lldpData.lines || []
          this.lldpNodeKeys = Object.keys(lldpData).filter(key => key !== 'lines')
          const nodeList = {}
          const width = this.topoConfig.nodeSize || 50
          const height = this.topoConfig.nodeSize || 50
          this.lldpNodeKeys && this.lldpNodeKeys.forEach(key => {
            const fromData = lldpData[key]
            if(fromData && fromData.length > 0) {
              const topoNodeData = data.elements.find(ele => ele.resourceId == key)
              const fromNodeId = topoNodeData.id
              const fromNodeEdgePort = []
              fromData.forEach(item => {
                if(topoNodeData) {
                  const findNodeData = data.elements.find(ele => ele.resourceId == item.resourceId)
                  if(findNodeData) { // 如果这个lldp节点，在拓扑中也有，则不渲染这个lldp节点，以拓扑中的节点为准
                    // const toNodeId = findNodeData.id
                    // const edge = {...item, type: 'lldp-line', fromResourceId: key, toResourceId: item.resourceId, 
                    //   isLLDPEdge: true,  
                    //   fromId: fromNodeId,
                    //   toId: toNodeId, 
                    //   id: getLldpEdgeId(fromNodeId, toNodeId, item.ifIndex, item.chassisId), 
                    //   config: {
                    //     nodeType: "lldp-line",
                    //     linkLabelType: this.topoConfig.linkLabelType
                    //   },
                    //   style: this.topoConfig.style
                    // }
                    // this.lldpTopoData.edges.push(edge)
                  } else {
                    const toNodeId = getLldpNodeId(item.resourceId, key, item.chassisId, item.ifIndex)
                    if(!nodeList[toNodeId]) {
                      const node = { type: 'node', id: toNodeId,
                        linkTopoNodeResourceId: [key],
                        topoNodeInfo: {[key]: topoNodeData},
                        ip: item.ip,
                        datas: [item],
                        isLLDPNode: true,
                        width,
                        height,
                        config: {
                          ...lldpNodeData,
                          nodeType: "lldp-node",
                          nodeLabelType: this.topoConfig.nodeLabelType
                        },
                        style: this.topoConfig.style
                      }
                      this.lldpTopoData.nodes.push(node)
                      nodeList[toNodeId] = node
                    } else {
                      nodeList[toNodeId].linkTopoNodeResourceId.push(key)
                      nodeList[toNodeId].topoNodeInfo[key] = topoNodeData
                      nodeList[toNodeId].datas.push(item)
                    }
                    if(!fromNodeEdgePort.includes(item.ifIndex)) {
                      const edge = {...item, type: 'lldp-line', fromResourceId: key, toResourceId: item.resourceId, 
                        isLLDPEdge: true,  
                        fromId: fromNodeId,
                        toId: toNodeId, 
                        id: getLldpEdgeId(fromNodeId, toNodeId, item.ifIndex, item.chassisId), 
                        config: {
                          nodeType: "lldp-line",
                          linkLabelType: this.topoConfig.linkLabelType
                        },
                        style: this.topoConfig.style
                      }
                      fromNodeEdgePort.push(item.resourceId + '#' + item.ifIndex)
                      this.lldpTopoData.edges.push(edge)
                    }
                  }
                }
              })
            }
          })
        }
      } else {
        this.lldpNodeKeys = []
        this.$errorTip(lldpMessage)
      }
      this.config = Object.assign(
        // 原始数据
        { ...originConfigInit },
        { ...this.topoConfig },
        // 操作数据
        data.config,
        { topoLabel: this.topoConfig.topoLabel }
      );

      if (!data.config) {
        // 初始化颜色
        this.config.labelColor =
          this.$$theme === "dark" ? "#ffffff" : "#000000";
      }

      const { name } = data;
      this.config.name = name;
      if (
        !this.config.nodeLabelType ||
        typeof this.config.nodeLabelType === "string"
      ) {
        this.config.nodeLabelType = [nodeLabelOptions[1].value];
      }
      if (!this.config.linkLabelType) {
        // none port
        this.config.linkLabelType = [];
      }

      this.graphTitle = data.label + this.graphTitle;

      // 通过resourceId 查找对应的名称
      const nodesResourceIds =
        data.elements.filter((item) => item.resourceId) || [];
      const linksResourceIds =
        data.lines.filter((item) => item.resourceId) || [];

      resourceService
        .topoPeek([...nodesResourceIds, ...linksResourceIds])
        .then((res) => {
          function rewriteObjectForLabelType(object, item) {
            const currentObj = object.find((obj) => obj.resourceId === item.id);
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
            if(element.resourceId != null) {
              // element.config.lldpNodeNum = this.lldpTopoData[element.resourceId]?.nodes.length || 0
              element.config.lldpNodeNum = this.lldpTopoData.nodes.filter(node => node.linkTopoNodeResourceId.includes(element.resourceId + ''))?.length || 0
            }
          });
        })
        .finally(() => {
          this.topoData.edges = edgesToG6(data.lines, this.config, this.noDiscoveryTopoLines, this.graph, {
            AlarmLevel: this.__getTopoAlarmLevel(),
          });
          let lldpEdges = null
          let lldpNodes = null
          if(this.lldpTopoData.nodes && this.lldpTopoData.nodes.length > 0) {
            lldpNodes = [...this.lldpTopoData.nodes]
          }
          if(this.lldpTopoData.edges && this.lldpTopoData.edges.length > 0) {
            lldpEdges = [...this.lldpTopoData.edges]
          }
          // if(this.lldpTopoData && Object.keys(this.lldpTopoData).length > 0) {
          //   lldpEdges = []
          //   lldpNodes = []
          //   for(let key of Object.keys(this.lldpTopoData)) {
          //     lldpEdges.push(...this.lldpTopoData[key].edges)
          //     lldpNodes.push(...this.lldpTopoData[key].nodes)
          //   }
          // }
          if(lldpEdges) {
            this.topoData.edges.push(...lldpEdgesToG6(lldpEdges, this.config, this.graph, {
              AlarmLevel: this.__getTopoAlarmLevel(),
            }));
          }
          this.topoData.combos = combosToG6(data.elements, this.config);

          if (data.elements.length > 300) {
            data.elements = data.elements.map((item) => ({
              ...item,
              type: "lldp-topo-node",
            }));
          }
          this.topoData.nodes = nodesToG6(data.elements, {
            theme: this.$$theme,
          });
          if(lldpNodes) {
            this.topoData.nodes.push(...lldpNodesToG6(lldpNodes, {
              theme: this.$$theme,
            }));
          }
          if (this.$refs["topoTool"]) {
            this.$refs["topoTool"].showNodeStyle = data.elements.length < 300;
          }
          this.initG6();
        });
    },
    initG6() {
      registryLldpNode({
        labelColor: this.config.labelColor,
        alarmLevel: this.config.alarmLevel,
        ALARMLEVEL: this.__getTopoAlarmLevel(),
        ref: this,
      });
      registryTopoNode({
        labelColor: this.config.labelColor,
        alarmLevel: this.config.alarmLevel,
        ALARMLEVEL: this.__getTopoAlarmLevel(),
        ref: this,
      });
      registryTopoNodeCard({
        labelColor: this.config.labelColor,
        alarmLevel: this.config.alarmLevel,
        ALARMLEVEL: this.__getTopoAlarmLevel(),
        theme: this.$$theme,
        ref: this,
      });
      registryTopoCombo({
        labelColor: this.config.labelColor,
      });
      registryTopoEdge({
        labelColor: this.config.lineTextColor,
        alarmLevel: this.config.alarmLevel,
        ALARMLEVEL: this.__getTopoAlarmLevel(),
        ref: this,
      });

      const grid = new G6.Grid({
        img: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAyMCAyMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTIwIDBIMVYxSDIwVjBaIiBmaWxsPSIjREZERkRGIiBmaWxsLW9wYWNpdHk9IjAuNSIvPgo8cGF0aCBkPSJNMSAyMEwxIDBMMi4wMjY1NmUtMDYgMEwyLjAyNjU2ZS0wNiAyMEgxWiIgZmlsbD0iI0RGREZERiIgZmlsbC1vcGFjaXR5PSIwLjUiLz4KPC9zdmc+Cg==",
      });
      const minimap = new G6.Minimap({
        size: [200, 150],
        container: this.$refs.llpdTopoToolsMinimap,
      });
      // 为了辅助线生效，必须的处理
      // document.getElementsByClassName("app-main")[0].style.background = "none";

      if (this.graph) {
        this.graph.destroy();
      }

      const dragNodeUpdate = (e, targetItem, self) => {
        const nodeModel = e.item.getModel();
        const combo = this.graph.findById(nodeModel.parentId);
        if (combo) {
          const comboModel = combo.getModel();
          if (comboModel.config.isLock) {
            return false;
          }
        }

        return true;
      };

      const dragNodeShouldEnd = (e, targetItem, self) => {
        try {
          let allowDrop = true;
          const dragModel = this.nowDrag?.getModel();

          if (dragModel) {
            const combo = this.graph.findById(dragModel.parentId);
            if (combo) {
              const comboModel = combo.getModel();
              if (comboModel.config.isLock) {
                return false;
              }
            }
          }

          if (e.item && dragModel) {
            // 悬浮背景不能拖入分组
            if (isFloatImgById(dragModel.id) && e.item.getType() === "combo") {
              this.$message.error("悬浮背景不能拖入分组!");
              allowDrop = false;
            }

            if (targetItem) {
              const { config } = targetItem.getModel();
              if (config?.isLock || config?.collapsed) {
                allowDrop = false;
              }
            }
          }

          return allowDrop;
        } catch (error) {
          console.error("what happened", error);
        }
      };

      const dragComboShouldUpdate = (e, targetItem, self) => {
        const model = e.item.getModel();
        const { config } = model;
        if (config.isLock) {
          return false;
        } else {
          return true;
        }
      };

      const dragComboShouldEnd = (e, targetItem, self) => {
        return false;
      };

      const adjustSize = {
        width: this.$refs.mountNode?.clientWidth,
        height: this.$refs.mountNode?.clientHeight,
      };

      let plugins = [tooltip({ $$hiteConfig: this.$$hiteConfig }, this), grid];
      plugins = plugins.concat(minimap);

      this.graph = new G6.Graph({
        container: this.mountNodeId, // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
        width: adjustSize.width, // Number，必须，图的宽度
        height: adjustSize.height, // Number，必须，图的高度

        groupByTypes: false,
        linkCenter: true,
        fitView: true,
        fitViewPadding: 20,
        modes: {
          default: [
            {
              type: "zoom-canvas",
              enableOptimize: this.topoData.nodes.length > 300,
            },
            {
              type: "drag-canvas",
              enableOptimize: this.topoData.nodes.length > 300,
            },
            "brush-select",
            {
              type: "drag-node",
              shouldUpdate: dragNodeUpdate,
              shouldEnd: dragNodeShouldEnd,
            },
            {
              type: "click-select",
              multiple: true,
              trigger: "ctrl",
            },
            // "drag-combo",
            {
              type: "drag-combo",
              shouldUpdate: dragComboShouldUpdate,
              shouldEnd: dragComboShouldEnd,
            },
            // "collapse-expand-combo",
          ],
          // layout: {
          //   type: "Grid",
          //   unitRadius: 50,
          //   center: [500, 300],
          // },
        },
        defaultNode: {
          type: "lldp-topo-node",
        },
        defaultEdge: {
          type: "lldp-topo-line",
          labelCfg: { refY: 0 },
          style: {
            lineAppendWidth: 16,
            stroke: "#66bc57",
            //   endArrow: { path: G6.Arrow.triangle(10, 20, 25), d: 0 },
            //   startArrow: { path: G6.Arrow.triangle(10, 20, 25), d: 0 },
          },
        },
        defaultCombo: {
          type: "lldp-topo-combo",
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

      const graph = this.graph;

      graph.on("afterrender", () => {
        setTimeout(() => {
          this.graph?.getNodes()?.forEach((item) => {
            item.toFront();
          });
          this.graph?.getCombos()?.forEach((item) => {
            item.toBack();
          });
          this.graph && this.lldpNodeLayout()
        }, 600);
      });

      this.aftercreateedge();

      // 数据初始化
      graph.data(this.topoData); // 读取 Step 2 中的数据源到图上

      // 画布渲染
      graph.render();

      if (this.config.zoom || this.config.canvasX || this.config.canvasY) {
        graph.zoom(this.config.zoom);
        graph.translate(this.config.canvasX, this.config.canvasY);
      }

      this.renderBackgroundImg(this.config.backgroundSet);

      if (typeof this.config.eagleEye === "boolean") {
        const domEagleEye =
          document.getElementsByClassName("llpd-topo-tools-minimap")[0];
        if (this.config.eagleEye) {
          domEagleEye.style.display = "block";
        } else {
          domEagleEye.style.display = "none";
        }
      }

      const readyToSort = [];
      const subnetIds = [];
      this.graph.getNodes()?.forEach((item) => {
        const model = item.getModel();

        //handle lock
        if (model.config.isLock) {
          item.lock();
        }

        // 示意图元层级排序
        if (model.config.nodeLayer) {
          readyToSort.push({ node: item, layer: model.config.nodeLayer });
        }

        // 子图查询统计
        if (model.config.isVirtualNode) {
          const { virtualNode } = model.config;
          if (virtualNode.id) {
            subnetIds.push({ id: virtualNode.id, node: item });
          }
        }
      });

      // 子图查询
      if (subnetIds.length > 0) {
        alarmStatistic(subnetIds.map((item) => item.id)).then((res) => {
          if (res.data?.length > 0) {
            res.data.forEach((item) => {
              if (item.alarmCount?.length > 0) {
                const maxLevel = Math.max(
                  ...item.alarmCount.map((item) => item.level)
                );

                const maxCount = item.alarmCount.filter(
                  (item) => item.level === maxLevel
                )[0];
                const topologyId = item.topologyId;
                subnetIds.forEach((item) => {
                  if (item.id === topologyId) {
                    const model = item.node.getModel();
                    item.node.update({
                      alarmCount: maxCount.count,
                      maxLevel: maxCount.level,
                    });
                  }
                });
              }
            });
          }
        });
      }

      readyToSort.sort((a, b) => {
        return b.layer - a.layer;
      });

      // render minimap
      if (this.config.backgroundSet) {
        const miniMapDom =
          document.getElementsByClassName("llpd-topo-tools-minimap")[0];
        const { usePureColor, color } = this.config.backgroundSet;
        if (usePureColor && miniMapDom) {
          miniMapDom.style.backgroundColor = color;
        }
      }

      // mixins
      this.initTopoEvent();
      if (this.changeLoading) {
        this.changeLoading(false);
      }
      this.$emit("isBusy", false);

      // 风暴hull不要了
      // alarmService.getTopologyAlarm().then((res) => {
      //   const combosId = [];
      //   const resourceIds = res.data;
      //   const nodesIds = this.graph
      //     .getNodes()
      //     .filter((item) => {
      //       const model = item.getModel();
      //       if (resourceIds.includes(model.resourceId)) {
      //         return true;
      //       }
      //     })
      //     .map((item) => {
      //       const model = item.getModel();
      //       if (model.parentId > 0) {
      //         combosId.push(model.parentId);
      //       }
      //       return model.id;
      //     });

      //   this.currentHull = renderHull(this.graph, nodesIds, combosId);
      // });

      //! this is a stupid code, but can't find a better solution.
      setTimeout(() => {
        readyToSort.forEach((item) => {
          item.node.toBack();
        });
      }, 1000);
    },
    dialogCloseHandler() {
      this.$emit('close')
      if(this.isRefreshTopo) {
        this.$emit('refreshTopo')
      }
    },
    renderBackgroundImg(backgroundSet) {
      // console.log("🚀 ~ renderBackgroundImg ~ backgroundSet:", backgroundSet)
      // !该方法的渲染层级逻辑较为繁琐，需要参考DOM节点层级实际情况再修改！注意，层级指的是 dom 节点树。
      // !头都秃了
      if (!this.graph) {
        return;
      }
      if (!backgroundSet) {
        backgroundSet = this.config.backgroundSet;
      } else {
        backgroundSet = { ...this.config.backgroundSet, ...backgroundSet };
        this.config.backgroundSet = backgroundSet;
      }
      const miniMapDom =
        document.getElementsByClassName("llpd-topo-tools-minimap")[0];
      const canvas = this.$refs.mountNode.getElementsByTagName("canvas")[0];
      if (backgroundSet.usePureColor) {
        this.$refs.mountNode.style = `background-color: ${backgroundSet.color};`;
        if (miniMapDom) {
          miniMapDom.style.backgroundColor = backgroundSet.color;
        }
      } else if (backgroundSet.bgImg) {
        const imgUrl = `background-image: url(ops/api/v1/icon/download/${backgroundSet.bgImg});`;
        const { bgStyle, bgImg } = backgroundSet;
        if (bgStyle || bgImg) {
          this.$refs.mountNode.style = imgUrl + bgStyle;
        }
      } else {
        // !to origin
        const correctDOM = this.$refs.mountNode.firstChild;
        correctDOM.style.removeProperty("background-image");
        this.$refs.mountNode.removeAttribute("style");
      }
  
    },
    exportLLDPView() {
      this.topoToolLoading = true
      exportLLDPView(this.topologyId).finally(() => {
        this.topoToolLoading = false
      })
    },
    lldpNodeLayout() {
      // if(this.lldpTopoData && Object.keys(this.lldpTopoData).length > 0) {
      //   for(let key of Object.keys(this.lldpTopoData)) {
      //     const lldpItemData = this.lldpTopoData[key]
      //     const x = lldpItemData.topoNodeInfo.x
      //     const y = lldpItemData.topoNodeInfo.y
      //     const subgraphLayout = new G6.Layout['concentric']({
      //       type: "concentric",
      //       focusNode: lldpItemData.topoNodeInfo.id+"",
      //       equidistant: true,
      //       linkDistance: 1,
      //       nodeStrength: 10000,
      //       factor: 5,
      //       gravity: 200,
      //       radius: null,
      //       center: [x, y],
      //       nodeSize: 200,
      //       preventOverlap: true,     // 可选，必须配合 nodeSize
      //       nodeSpacing: 20,
      //       sortStrength: 1000,
      //       strictRadial: false,       // 可选
      //       workerEnabled: true,
      //       clustering: true,
      //       nodeClusterBy: "linkTopoNodeResourceId",
      //       clusterNodeStrength: 2000
      //     });
      //     const layoutNodes = this.graph.findAll('node', (node) => {
      //       return node.getModel().linkTopoNodeResourceId == key || node.getModel().resourceId == key
      //     });
      //     const layoutEdges = this.graph.findAll('edge', (edge) => {
      //       return edge.getModel().fromResourceId == key && edge.getModel().isLLDPEdge
      //     });
      //     // 初始化布局，灌入子图数据
      //     subgraphLayout.init({
      //       nodes: layoutNodes.map(item => item.getModel()),
      //       edges: layoutEdges.map(item => item.getModel()),
      //     });
      //     // 执行布局
      //     subgraphLayout.execute();
      //   }
      //   // 图实例根据数据更新节点位置
      //   this.graph.positionsAnimate();
      // }
      if(this.lldpNodeKeys && this.lldpNodeKeys.length > 0 && this.lldpTopoData && this.lldpTopoData.nodes.length > 0) {
        for(let key of this.lldpNodeKeys) {
          const currNodes = this.lldpTopoData.nodes.filter(node => node.linkTopoNodeResourceId[0] == key)
          if(currNodes && currNodes.length > 0) {
            const topoNodeData = currNodes[0].topoNodeInfo[key]
            const x = topoNodeData.x
            const y = topoNodeData.y
            const subgraphLayout = new G6.Layout['concentric']({
              type: "concentric",
              focusNode: topoNodeData.id+"",
              equidistant: true,
              linkDistance: 1,
              nodeStrength: 10000,
              factor: 5,
              gravity: 200,
              radius: null,
              center: [x, y],
              nodeSize: 200,
              preventOverlap: true,     // 可选，必须配合 nodeSize
              nodeSpacing: 20,
              sortStrength: 1000,
              strictRadial: false,       // 可选
              workerEnabled: true,
              clustering: true,
              nodeClusterBy: "linkTopoNodeResourceId",
              clusterNodeStrength: 2000
            });
            const layoutNodes = this.graph.findAll('node', (node) => {
              return (node.getModel().isLLDPNode && node.getModel().linkTopoNodeResourceId.includes(key)) || node.getModel().resourceId == key
            });
            const layoutEdges = this.graph.findAll('edge', (edge) => {
              return edge.getModel().isLLDPEdge && edge.getModel().fromResourceId == key
            });
            // 初始化布局，灌入子图数据
            subgraphLayout.init({
              nodes: layoutNodes.map(item => item.getModel()),
              edges: layoutEdges.map(item => item.getModel()),
            });
            // 执行布局
            subgraphLayout.execute();
          }
        }
        // this.lldpTopoData.nodes.forEach(node => {
        //   const topoNodeInfoKeys = Object.keys(node.topoNodeInfo)
        //   // 如果一个lldp节点出现在多个拓扑图节点上，则布局在第一个拓扑图节点上
        //   const topoNode = node.topoNodeInfo[topoNodeInfoKeys[0]]
        //   const x = topoNode.x
        //   const y = topoNode.y
        //   const subgraphLayout = new G6.Layout['concentric']({
        //     type: "concentric",
        //     focusNode: topoNode.id+"",
        //     equidistant: true,
        //     linkDistance: 1,
        //     nodeStrength: 10000,
        //     factor: 5,
        //     gravity: 200,
        //     radius: null,
        //     center: [x, y],
        //     nodeSize: 200,
        //     preventOverlap: true,     // 可选，必须配合 nodeSize
        //     nodeSpacing: 20,
        //     sortStrength: 1000,
        //     strictRadial: false,       // 可选
        //     workerEnabled: true,
        //     clustering: true,
        //     nodeClusterBy: "linkTopoNodeResourceId",
        //     clusterNodeStrength: 2000
        //   });
        //   const layoutNodes = this.graph.findAll('node', (node) => {
        //     return node.getModel().linkTopoNodeResourceId == key || node.getModel().resourceId == key
        //   });
        //   const layoutEdges = this.graph.findAll('edge', (edge) => {
        //     return edge.getModel().fromResourceId == key && edge.getModel().isLLDPEdge
        //   });
        //   // 初始化布局，灌入子图数据
        //   subgraphLayout.init({
        //     nodes: layoutNodes.map(item => item.getModel()),
        //     edges: layoutEdges.map(item => item.getModel()),
        //   });
        //   // 执行布局
        //   subgraphLayout.execute();
        // })
        // 图实例根据数据更新节点位置
        this.graph.positionsAnimate();
      }
    },
    refreshTopo() {
      this.topoToolLoading = true;
      setTimeout(() => {
        this.init()
        this.isRefreshTopo = true
      }, 5000)
    },
    resizeGraph: debounce(function() {
      if (!this.graph || this.graph.get('destroyed')) {
        return;
      }
      const container = this.$refs.mountNode;
      const width = Math.round(container.getBoundingClientRect().width)
      const height = Math.round(container.getBoundingClientRect().height)
      if (!container || !width || !height) return;
      this.graph.changeSize(width, height);
      this.graph.positionsAnimate();
    }, 300) 
  },
};
</script>
<style lang="scss" scoped>
.lldpview-dialog {
  ::v-deep {
    .el-dialog {
      height: 86vh;
      display: flex;
      flex-direction: column;
      .el-dialog__header {
        min-height: 36px;
      }
      .el-dialog__body {
        flex: 1;
        overflow: hidden;
        .dialog-wrapper {
          height: 100%;
          padding: 0;
        }
      }
    }
  }
  .mount-node {
    position: relative;
    height: 100%;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    &:fullscreen {
      background-color: var(--basic-bg-color);
    }
  }
  .llpd-topo-tools-minimap {
    position: absolute;
    right: 4px;
    bottom: 4px;
    border: 1px solid #e2e2e2;
    background: var(--basic-bg-color);
  }
  .llpd-topo-tooltip {
    position: relative;
    left: 0;
    top: 0;
  }
  
}
</style>
<style lang="scss">
.llpd-g6-tooltip {
  z-index: 9999;
  padding: 10px;
  width: 316px;
  background-color: var(--basic-bg-color);
  box-shadow: 2px 2px 10px 0px rgba(0, 0, 0, 0.25);
  border-radius: 4px 4px 4px 4px;
  opacity: 0;
  border: 1px solid #cdcdcd;
  ul {
    margin: 0;
    padding: 0;
    .tip-item {
      margin: 0;
      margin-top: 5px;
      margin-bottom: 5px;
      padding: 0;
      display: flex;
      // justify-content: space-between;
      font-size: 14px;
      // color: #262626;
      color: var(--basic-font-color);
      position: relative;
      height: 20px;
      justify-content: flex-start;
      .label {
        display: inline-block;
        white-space: pre;
        text-align: right;
        width: 110px;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .value {
        margin-left: 10px;
        width: 150px;
        text-overflow: ellipsis;
        white-space: pre;
        text-overflow: ellipsis;
        overflow: hidden;
        .green-value {
          color: #52bc47;
        }
        .red-value {
          color: #ec3f3f;
        }
      }
      .tooltip-loading {
        position: absolute;
        right: 0;
        top: 0;
      }
    }
    .el-progress-bar__innerText {
      // color: var(--basic-font-color);
      color: #000;
    }
  }
}
</style>
