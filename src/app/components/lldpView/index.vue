<template>
  <hite-dialog class="common-dialog lldpview-dialog" key="downLinkDialog" :visible.sync="topoToolVisible" title="LLDP视图"
    width="80%" top="7vh" :show-close="true" @close="dialogCloseHandler">
    <div class="dialog-wrapper" ref="lldpContainer" v-loading="topoToolLoading">
      <lldpTopoTool ref="topoTool" @lldpToolsClick="lldpToolsClick" v-bind="$attrs" :topoConfig="config"
        :topologyId="topologyId" :alarmLevel="alarmLevel" :isSubnet="isSubnet" @exportLLDPView="exportLLDPView"
        @refreshTopo="refreshTopo" :lldpTopoData="lldpTopoData" :graph="graph" :lldpNodesTotalNum="lldpNodesTotalNum"
        v-if="graph" />
      <div class="topo-graph" style="position: relative; width: 100%; height: calc(100% - 40px); overflow: hidden;">
        <div class="llpd-topo-tooltip" ref="llpdTopoTooltip"></div>
        <div ref="mountNode" class="mount-node" :id="mountNodeId"></div>
        <div id="llpdTopoToolsMinimap" class="llpd-topo-tools-minimap" ref="llpdTopoToolsMinimap"></div>
      </div>
    </div>
    <err-notice ref="errNotice"></err-notice>
  </hite-dialog>
</template>

<script>
import G6 from "@antv/g6";
import { getArray } from "@/utils/index";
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
import { updateArrowColor } from "@/app/monitor/topology/g6Assets/utils.js";
import { debounce } from "lodash";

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
      lldpTopoData: { nodes: [], edges: [] },
      lldpViewOriginalDataMap: {},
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
      resizeObserver: null,
      lldpNodeKeys: [],
      lldpNodesTotalNum: 0,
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
    },
    async getTopologyData(id) {
      this.graphTitle = "_LLDP视图__" + new Date().toLocaleString();
      // 查询topo图数据
      const { data, status, message } = await getTopology(id);

      if (!data) {
        this.$refs.errNotice.open("拓扑图已被删除");
        this.topoToolLoading = false;
        return;
      } else {
        this.$refs.errNotice.close();
      }

      // 对每个节点应用全局的nodeLabelType
      data.elements && data.elements.forEach(ele => {
        if (!ele.config) {
          ele.config = {}
        }
        ele.config.nodeLabelType = this.topoConfig.nodeLabelType
      })

      // 对每条线应用全局的linkLabelType
      data.lines && data.lines.forEach(line => {
        if (!line.config) {
          line.config = {}
        }
        line.config.linkLabelType = this.topoConfig.linkLabelType
      })

      this.lldpTopoData = { nodes: [], edges: [] }
      this.noDiscoveryTopoLines = []

      // 获取lldp数据
      const { data: lldpData, status: lldpStatus, message: lldpMessage } = await getLLDPView(id)

      if (lldpStatus == 200) {
        if (lldpData) {
          this.lldpViewOriginalDataMap = lldpData;
          // lldp数据的相关链路id
          this.noDiscoveryTopoLines = lldpData.lines || []
          // lldp数据的相关节点id
          this.lldpNodeKeys = Object.keys(lldpData).filter(key => key !== 'lines')
          const nodeList = {}
          const width = this.topoConfig.nodeSize || 50
          const height = this.topoConfig.nodeSize || 50
          // 链路去重记录，key为 fromNodeId_toNodeId_ifIndex_chassisId
          const edgeDeduplicationMap = {};
          this.lldpNodeKeys && this.lldpNodeKeys.forEach(key => {
            // key为 fromNodeResourceId
            const toList = lldpData[key]
            if (toList && toList.length > 0) {
              const fromDataInTopo = data.elements.find(ele => ele.resourceId == key)
              const fromNodeId = fromDataInTopo.id
              const fromNodeEdgePort = []
              toList.forEach(item => {
                if (fromDataInTopo) {
                  const toDataInTopo = data.elements.find(ele => ele.resourceId == item.resourceId)
                  if (toDataInTopo) {
                    // ifIndex：fromNode的端口索引，toIndex：toNode的端口索引
                    const { ifIndex, toIndex } = item;
                    // 生成去重key, 用于过滤重复的链路数据，key值由fromNode的端口索引、toNode的端口索引、toNode的资源id、fromNode的资源id组成
                    // 通过sort()方法确保key值的顺序一致，避免重复的key值
                    const edgeKey = [
                      ifIndex,
                      toIndex,
                      toDataInTopo.resourceId,
                      fromDataInTopo.resourceId,
                    ].sort().toString();

                    // 如果去重map中不存在该key，则添加
                    if (!edgeDeduplicationMap[edgeKey]) {
                      edgeDeduplicationMap[edgeKey] = true;

                      const toNodeId = toDataInTopo.id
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
                      this.lldpTopoData.edges.push(edge)
                    }
                  } else {
                    const toNodeId = getLldpNodeId(item.resourceId, key, item.chassisId, item.ifIndex)
                    if (!nodeList[toNodeId]) {
                      const node = {
                        type: 'node', id: toNodeId,
                        linkTopoNodeResourceId: [key],
                        topoNodeInfo: { [key]: fromDataInTopo },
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
                      nodeList[toNodeId].topoNodeInfo[key] = fromDataInTopo
                      nodeList[toNodeId].datas.push(item)
                    }
                    if (!fromNodeEdgePort.includes(item.ifIndex)) {
                      const edge = {
                        ...item, type: 'lldp-line', fromResourceId: key, toResourceId: item.resourceId,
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
            if (element.resourceId != null) {
              // element.config.lldpNodeNum = this.lldpTopoData[element.resourceId]?.nodes.length || 0
              const resourceLldpList = getArray(
                this.lldpViewOriginalDataMap[element.resourceId]
              );
              element.config.lldpNodeNum = resourceLldpList.length;
              this.lldpNodesTotalNum += element.config.lldpNodeNum;
            }
          });
        })
        .finally(() => {
          this.topoData.edges = edgesToG6(data.lines, this.config, this.noDiscoveryTopoLines, this.graph, {
            AlarmLevel: this.__getTopoAlarmLevel(),
          });
          let lldpEdges = null
          let lldpNodes = null
          if (this.lldpTopoData.nodes && this.lldpTopoData.nodes.length > 0) {
            lldpNodes = [...this.lldpTopoData.nodes]
          }
          if (this.lldpTopoData.edges && this.lldpTopoData.edges.length > 0) {
            lldpEdges = [...this.lldpTopoData.edges]
          }

          if (lldpEdges) {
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
          if (lldpNodes) {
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
        // fitView: true,
        // fitViewPadding: 20,
        fitCenter: true,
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
            lineWidth: 2,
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
          this.topoToolLoading = false;
        }, 600);
      });

      this.aftercreateedge();

      // 数据初始化
      graph.data(this.topoData); // 读取 Step 2 中的数据源到图上

      // 画布渲染
      graph.render();
      this.initAdjustZoom()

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

      //! this is a stupid code, but can't find a better solution.
      setTimeout(() => {
        readyToSort.forEach((item) => {
          item.node.toBack();
        });
      }, 1000);

      // render one part offline node to set line color
      // !这种逻辑破坏了从服务端状态渲染图元的规则，为了应对设备掉线而链路在线的场景
      const allEdges = this.graph.getEdges();
      allEdges.forEach((item) => {
        const sourceModel = item.getSource().getModel();
        const targetModel = item.getTarget().getModel();
        let model = item.getModel();
        if (
          (sourceModel.config?.resourceInfo?.workingState?.toUpperCase() ===
            "OFFLINE" ||
            targetModel.config?.resourceInfo?.workingState?.toUpperCase() ===
              "OFFLINE") &&
          ["UNKNOWN", "ONLINE"].includes(model.workingState?.toUpperCase())
        ) {
          model.deviceOff = true;

          // style.[arrow].d > 1 代表箭头存在
          // if (model.style?.startArrow?.d > 1) {
          //   model.style.startArrow.fill = "#ec3f3f";
          //   model.style.startArrow.stroke = "#ec3f3f";
          // }
          // if (model.style?.endArrow?.d > 1) {
          //   model.style.endArrow.fill = "#ec3f3f";
          //   model.style.endArrow.stroke = "#ec3f3f";
          // }

          model = updateArrowColor(model, {
            AlarmLevel: this.__getTopoAlarmLevel(),
            updateModel: { deviceOff: model.deviceOff },
          });
          item.update(model);
        } else {
          model.deviceOff = false;
          model = updateArrowColor(model, {
            AlarmLevel: this.__getTopoAlarmLevel(),
            updateModel: { deviceOff: model.deviceOff },
          });
          item.update(model);
        }

        // 停用不处理线路
        if (model.config?.resourceInfo?.monitorState?.toString() === "0") {
          model.deviceOff = false;
          model = updateArrowColor(model, {
            AlarmLevel: this.__getTopoAlarmLevel(),
            updateModel: { deviceOff: model.deviceOff },
          });
          item.update(model);
        }
      });
    },
    // 调整缩放比例，如果渲染范围比画布大，则缩小，但不放大
    initAdjustZoom() {
      const group = this.graph.getGroup();
      const bbox = group.getCanvasBBox();

      // 计算图的尺寸
      const graphWidth = bbox.maxX - bbox.minX;
      const graphHeight = bbox.maxY - bbox.minY;

      // 容器尺寸
      const containerWidth = this.graph.getWidth();
      const containerHeight = this.graph.getHeight();

      // 计算所需缩放比例
      const scaleX = (containerWidth) / graphWidth;
      const scaleY = (containerHeight) / graphHeight;
      const targetScale = Math.min(scaleX, scaleY);

      // 当前缩放比例
      const currentScale = this.graph.getZoom();

      // 仅当需要缩小时调整
      if (targetScale < currentScale) {
        this.graph.zoomTo(targetScale);
        // 居中显示
        const center = {
          x: containerWidth / 2 - (bbox.maxX - bbox.minX) * targetScale / 2,
          y: containerHeight / 2 - (bbox.maxY - bbox.minY) * targetScale / 2,
        };
        this.graph.moveTo(center.x, center.y);
      }
    },
    dialogCloseHandler() {
      this.$emit('close')
      if (this.isRefreshTopo) {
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
      if (
        this.lldpNodeKeys &&
        this.lldpNodeKeys.length > 0 &&
        this.lldpTopoData &&
        this.lldpTopoData.nodes.length > 0
      ) {
        // 1. 收集主图所有节点的位置
        const mainNodePositions = {};
        this.graph.getNodes().forEach(node => {
          const model = node.getModel();
          if (!model.isLLDPNode) {
            mainNodePositions[model.id] = { x: model.x, y: model.y };
          }
        });

        // 2. 记录已用的子图圆心和半径，避免子图之间重叠
        const usedCenters = [];

        // 3. 为每个子图布局
        const baseRadius = 120; // 最小半径
        const radiusStep = 60;  // 子图节点多时自动增大半径
        const angleStep = (2 * Math.PI) / this.lldpNodeKeys.length; // 子图之间的角度间隔

        this.lldpNodeKeys.forEach((key, idx) => {
          const currNodes = this.lldpTopoData.nodes.filter(
            node => node.linkTopoNodeResourceId[0] == key
          );
          if (currNodes && currNodes.length > 0) {
            const topoNodeData = currNodes[0].topoNodeInfo[key];
            const centerX = topoNodeData.x;
            const centerY = topoNodeData.y;

            // 计算本子图需要的半径（节点越多半径越大）
            const nodeCount = currNodes.length;
            let radius = baseRadius + nodeCount * radiusStep;

            // 计算本子图的布局起始角度，错开每个子图
            const startAngle = idx * angleStep;

            // 检查本子图圆心和半径是否会和已用的圆重叠，若重叠则增大半径
            let safe = false, tryCount = 0;
            while (!safe && tryCount < 10) {
              safe = true;
              for (const used of usedCenters) {
                const dx = centerX - used.x;
                const dy = centerY - used.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < radius + used.radius + 40) { // 40为安全间隔
                  radius += 80; // 增大半径
                  safe = false;
                  break;
                }
              }
              tryCount++;
            }
            usedCenters.push({ x: centerX, y: centerY, radius });

            // 以极坐标方式环形/扇形布局LLDP节点
            currNodes.forEach((node, i) => {
              const angle =
                startAngle +
                (i * (Math.PI * 2 - 0.5)) / nodeCount; // 0.5避免首尾重叠
              let x = centerX + radius * Math.cos(angle);
              let y = centerY + radius * Math.sin(angle);

              // 避免和主图节点重叠（如需更严格可再加碰撞检测）
              Object.values(mainNodePositions).forEach(pos => {
                const dx = x - pos.x;
                const dy = y - pos.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 80) { // 80为主图节点安全距离
                  const expand = 80 - dist;
                  x += (dx / dist) * expand;
                  y += (dy / dist) * expand;
                }
              });

              // 更新节点位置
              const graphNode = this.graph.findById(node.id);
              if (graphNode) {
                this.graph.updateItem(
                  graphNode,
                  {
                    x: x,
                    y: y,
                  },
                  false
                );
              }
            });
          }
        });

        // 动画更新
        this.graph.fitView(20);
      }
    },
    refreshTopo() {
      this.topoToolLoading = true;
      setTimeout(() => {
        this.init()
        this.isRefreshTopo = true
      }, 5000)
    },
    resizeGraph: debounce(function () {
      if (!this.graph || this.graph.get('destroyed')) {
        return;
      }
      const container = this.$refs.mountNode;
      const width = container && container.clientWidth
      const height = container && container.clientHeight
      if (!container || !width || !height) return;
      this.graph.changeSize(width, height);
      this.graph.fitCenter()
      // this.graph.positionsAnimate();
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
