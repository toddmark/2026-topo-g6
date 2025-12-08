import G6 from "@antv/g6";
import { defaultComboPadding } from "../../rightAttrBox/utils/constant";
import registryTopoNode from "../../g6Assets/topoNode";
import registryTopoNodeCard from "../../g6Assets/topoNodeCard";
import registryTopoNodeTerminal from "../../g6Assets/topoNodeTerminal";
import registryTopoCombo from "../../g6Assets/topoCombo";
import registryTopoEdge from "../../g6Assets/topoEdge";
import { registerBehavior } from "../../g6Assets/topoBehavior";
// import registryLayoutTree from "../../g6Assets/layout/tree";
import tooltip from "../../g6Assets/tooltip";
import {
  isFloatImgById,
  isVirtualNode,
  Grid,
  renderHull,
  updateArrowColor,
  TopoAlarmTool,
  batchMergeComboEdges,
} from "../../g6Assets/utils";

import alarmService from "@/api/monitor/alarmService";
import { alarmStatistic, getAlarmList } from "@/api/topology";
import { cloneDeep } from "lodash";
import GraphTool from "../../g6Class/graph.c.js";
import NodeTool from "../../g6Class/node.c.js";
import { isLowResolution, getArray } from '@/utils';
import CollapseEdge from "../../g6Class/edgeClass/collapseEdge.c";

export default {
  data() {
    return {
      currentGraphSize: { width: null, height: null },
      minimap: null,
    };
  },

  mounted() {

  },
  methods: {
    initG6(options = {}) {
      const { focus, zoom } = options;

      registryTopoNode({
        labelColor: this.config.labelColor,
        alarmLevel: this.config.alarmLevel,
        alarmEffect: this.config.alarmEffect,
        ALARMLEVEL: this.__getTopoAlarmLevel(),
        ref: this,
      });
      registryTopoNodeCard({
        labelColor: this.config.labelColor,
        alarmLevel: this.config.alarmLevel,
        alarmEffect: this.config.alarmEffect,
        ALARMLEVEL: this.__getTopoAlarmLevel(),
        theme: this.$$theme,
        ref: this,
      });
      registryTopoNodeTerminal({
        labelColor: this.config.labelColor,
        ref: this,
      });
      registryTopoCombo({
        labelColor: this.config.labelColor,
        ref: this,
      });
      registryTopoEdge({
        labelColor: this.config.lineTextColor,
        alarmLevel: this.config.alarmLevel,
        alarmEffect: this.config.alarmEffect,
        ALARMLEVEL: this.__getTopoAlarmLevel(),
        ref: this,
      });

      registerBehavior();

      // registryLayoutTree();

      const grid = new G6.Grid({
        img: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAyMCAyMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTIwIDBIMVYxSDIwVjBaIiBmaWxsPSIjREZERkRGIiBmaWxsLW9wYWNpdHk9IjAuNSIvPgo8cGF0aCBkPSJNMSAyMEwxIDBMMi4wMjY1NmUtMDYgMEwyLjAyNjU2ZS0wNiAyMEgxWiIgZmlsbD0iI0RGREZERiIgZmlsbC1vcGFjaXR5PSIwLjUiLz4KPC9zdmc+Cg==",
      });
      this.minimap = new G6.Minimap({
        size: [200, 150],
        className: "topo-tools-minimap",
      });
      this.miniMapInstance = this.minimap;
      // 为了辅助线生效，必须的处理
      // document.getElementsByClassName("app-main")[0].style.background = "none";

      if (this.graph) {
        this.graph.destroy();
      }

      const brushSelectShouldUpdate = (item, targetItem, self) => {
        const nodeModel = item.getModel();
        if (isFloatImgById(nodeModel.id)) {
          return false;
        }
        if (item.getType() === "node") {
          const combo = this.graph.findById(nodeModel.parentId);
          if (combo) {
            const comboModel = combo.getModel();
            if (comboModel.config.isLock) {
              return false;
            }
          }
        }

        return true;
      };

      // only default mode
      const dragNodeShouldBegin = (e, targetItem, self) => {
        const model = e.item.getModel();
        if (this.mode === "widget") {
          return false;
        }

        return true;
      };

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
              // 锁定的分组节点不可移动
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

            //

            // const hullMap = graph.getHulls();
            // const hull = hullMap?.["storm-hull"];
            // if (hull) {
            //   const hullResouceIds = hull.members.map(
            //     (item) => item.getModel().resourceId
            //   );

            //   if (
            //     hullResouceIds.includes(dragModel.resourceId) &&
            //     e.item.getType() === "combo"
            //   ) {
            //     this.$message.error("风暴节点不能拖入分组!");
            //     allowDrop = false;
            //   }
            // }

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
        if (self.mode === "widget") {
          return false;
        }
        const model = e.item.getModel();
        const { config } = model;
        if (config.isLock) {
          return false;
        } else {
          return true;
        }
        return true;
      };

      const dragComboShouldEnd = (e, targetItem, self) => {
        if (self.mode === "widget") {
          return false;
        }
        // 分组禁止拖入分组
        return false;
      };

      const adjustSize = {
        width: this.config.width
          ? this.config.width
          : this.$refs.topoContainer?.clientWidth,
        height: this.config.height
          ? this.config.height
          : this.mode === "widget"
          ? this.$refs.topoContainer?.clientHeight
          : this.$refs.topoContainer?.clientHeight - 40,
      };

      let plugins = [
        tooltip({ $$hiteConfig: this.$$hiteConfig, self: this }),
        grid,
      ];
      if (this.mode === "widget") {
        // plugins = [];
      } else {
        plugins = plugins.concat(this.minimap);
      }

      this.graph = new G6.Graph({
        container: this.mountNodeId, // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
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
            {
              type: this.mode !== 'widget' ? "brush-select" : "",
              includeCombos: true,
              shouldUpdate: brushSelectShouldUpdate,
            },
            {
              type: "click-select",
              multiple: true,
              trigger: "ctrl",
              shouldBegin: (e) => {
                if (this.mode === "widget") {
                  return false;
                }
                // NMS2-6933修复，如果点击的是告警角标，则禁止选中
                return !e.target.get("name")?.includes("alarm-");
              },
            },
            // "drag-combo",
            {
              type: "drag-selected-items",
              shouldBegin: dragNodeShouldBegin,
              shouldUpdate: (e, targetItem, self) => {
                if (!targetItem) {
                  return true;
                }

                // 判断是node还是combo
                const type = targetItem?.getType();

                if (type === "node") {
                  return dragNodeUpdate(e, targetItem, self);
                } else if (type === "combo") {
                  return dragComboShouldUpdate(e, targetItem, self);
                }
              },
              shouldEnd: (e, targetItem, self) => {
                if (!targetItem) {
                  // 拖动的是节点
                  return true;
                }

                const targetCombos = getArray(self.targetCombos);

                // 如果当前拖动的是combo
                if (targetCombos.length > 0) {
                  return dragComboShouldEnd(e, targetItem, self);
                } else {
                  // 拖动的是节点
                  return dragNodeShouldEnd(e, targetItem, self);
                }
              },
            },
            // "collapse-expand-combo",
          ],
          editNode: [
            {
              type: "zoom-canvas",
              enableOptimize: this.topoData.nodes.length > 50,
            },
            {
              type: "drag-canvas",
              enableOptimize: this.topoData.nodes.length > 50,
            },
            {
              type: "brush-select",
              includeCombos: true,
              shouldUpdate: brushSelectShouldUpdate,
            },
            {
              type: "click-select",
              multiple: true,
              trigger: "ctrl",
            },
            // "drag-combo",
            {
              type: "drag-selected-items",
              shouldUpdate: (e, targetItem, self) => {
                if (!targetItem) {
                  return true;
                }

                // 判断是node还是combo
                const type = targetItem?.getType();

                if (type === "node") {
                  return dragNodeUpdate(e, targetItem, self);
                } else if (type === "combo") {
                  return dragComboShouldUpdate(e, targetItem, self);
                }
              },
              shouldEnd: (e, targetItem, self) => {
                if (!targetItem) {
                  // 拖动的是节点
                  return true;
                }

                const targetCombos = getArray(self.targetCombos);

                // 如果当前拖动的是combo
                if (targetCombos.length > 0) {
                  return dragComboShouldEnd(e, targetItem, self);
                } else {
                  // 拖动的是节点
                  return dragNodeShouldEnd(e, targetItem, self);
                }
              },
            },
            // "collapse-expand-combo",
          ],
          editEdge: [
            {
              type: "click-select",
              multiple: true,
              trigger: "ctrl",
            },
            "drag-canvas",
            "zoom-canvas",
            {
              type: "create-edge",
              trigger: "drag",
              edgeConfig: {
                style: {
                  stroke: "#5dbc50",
                  lineDash: [4, 4],
                },
              },

              shouldBegin: (e, self) => {
                const { item, target } = e;
                const model = item.getModel();
                const type = item.getType();
                let allowDrag = true;
                // console.log("🚀 ~ initG6 ~ id:", model.id);
                this.createEdgeId = model.id;
                setTimeout(() => {
                  this.graph.getEdges().forEach((item) => {
                    item.toBack();
                  });
                }, 1000);

                // const excludeCondition = ["card-node-rect-bg-shape"].some(
                //   (item) => target?.cfg?.name.includes(item)
                // );
                // if (excludeCondition) {
                //   allowDrop = false;
                // }

                if (isFloatImgById(model.id) || type === "combo") {
                  allowDrag = false;
                }

                return allowDrag;
              },

              shouldEnd: (e, self) => {
                const { target, item } = e;
                const { id } = item.getModel();
                let allowDrop = true;
                const condition = [
                  "combo-",
                  "circle-shape",
                  "node-text-shape",
                ].some((item) => target?.cfg?.name?.includes(item));

                // console.log('item',target?.cfg?.name);
                if (id === this.createEdgeId) {
                  return false;
                }

                if (condition || target?.cfg?.name === undefined) {
                  allowDrop = false;
                }
                if (isFloatImgById(id)) {
                  allowDrop = false;
                }

                return allowDrop;
              },
            },
          ],
        },
        // layout: {
        //   type: "grid",
        //   unitRadius: 50,
        //   center: [500, 300],
        // },

        // layout:{
        //   type: "forceAtlas2",
        //   preventOverlap: true,
        //   kr: 100,
        //   kg: 1,
        // },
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

      const graph = this.graph;

      graph.on("afterrender", () => {
        this.graph?.getNodes()?.forEach((item) => {
          item.toFront();
        });
        this.graph?.getCombos()?.forEach((item) => {
          item.toBack();
        });
      });

      // NMS2-6802删除链路故障修复添加监听链路的删除事件
      graph.on("afterremoveitem", (e) => {
        if (
          e.item &&
          e.item.type === "topo-quadratic" &&
          e.item.shape === "topo-quadratic"
        ) {
          this.updateEdgeTypeToLine(e.item);
        }
      });

      this.aftercreateedge();

      // 数据初始化
      // graph.data(this.topoData); // 读取 Step 2 中的数据源到图上
      const data = cloneDeep(this.topoData);
      graph.data(data); // 读取 Step 2 中的数据源到图上

      // 保存之后会重新走 initG6 逻辑需要处理编辑态
      if (this.$refs["topoTool"]?.isEdit) {
        this.graph.setMode("editNode");
        // this.graph.changeData();
        Grid.show();
      } else {
        Grid.hide(this.$refs.topoContainer);
      }
      // 画布渲染
      graph.render();

      // 低分辨率逻辑处理
      this.X1024768();

      const nodeTool = new NodeTool(this.topoData);
      const nullXNode = nodeTool.getNullXNode();
      // nullXNode.forEach(item => {
      //   const node = graph.findById(item.id);
      //   node.hide();
      // })
      nodeTool.layoutNullPosNode(this.graph);
      nodeTool.applyGlobalConfig({ graph: this.graph, config: this.config });

      if (
        options?.notMove &&
        this.tempCanvasPos.zoom &&
        this.tempCanvasPos.canvasX
      ) {
        graph.zoom(this.tempCanvasPos.zoom);
        graph.translate(this.tempCanvasPos.canvasX, this.tempCanvasPos.canvasY);
      } else {
        this.initialMoving({ zoom, focus, config: this.config });
      }

      if (this.$refs["topoTool"]) {
        //? 异步获取graph对象
        this.$nextTick(() => {
          this.$refs["topoTool"].getTopoSearchResult();
        });
      }

      this.renderBackgroundImg(this.config.backgroundSet);

      // floatimg
      if (this.config.backgroundSet.floatImg) {
        this.renderFloatImg(this.config.backgroundSet.floatImg);
      }

      // minimap
      if (this.mode !== "widget") {
        if (typeof this.config.eagleEye === "boolean") {
          const domEagleEye =
            document.getElementsByClassName("topo-tools-minimap")[0];
          if (this.config.eagleEye) {
            domEagleEye.style.display = "block";
          } else {
            domEagleEye.style.display = "none";
          }
        }
        if (this.needToFitview) {
          this.graph.zoomTo(1);
          this.graph.fitCenter();
          this.needToFitview = false;
        }
      } else {
        if (!this.config.width || !this.config.height) {
          this.graph.fitView(20);
        }
      }

      this.sortAndUpdateVirtualNode();

      // render minimap
      if (this.config.backgroundSet) {
        const miniMapDom =
          document.getElementsByClassName("topo-tools-minimap")[0];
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

      this.currentGraphSize = {
        width: this.graph.getWidth(),
        height: this.graph.getHeight(),
      };

      this.$emit("isBusy", false);
      this.lastSaveData = this.graph.save();

      // 网络风暴服务
      alarmService.getTopologyAlarm().then((res) => {
        const combosId = [];
        const resourceIds = res.data;
        const nodesIds = this.graph
          .getNodes()
          .filter((item) => {
            const model = item.getModel();
            if (resourceIds.includes(model.resourceId)) {
              return true;
            }
          })
          .map((item) => {
            const model = item.getModel();
            if (model.parentId > 0) {
              combosId.push(model.parentId);
            }
            return model.id;
          });
        if (nodesIds.length > 0) {
          this.currentHull = renderHull(
            this.graph,
            nodesIds,
            combosId,
            this.config
          );
        }
      });

      this.getCurrentTopoAlarmForRightRing();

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

      const graphTool = new GraphTool(this.graph);
      if (graphTool.needAutoLayout) {
        graphTool.autoLayout({ self: this });
      }

      // 选中所有没有x y 坐标的图元
      // const nodesWithoutPosition = this.graph.getNodes().filter(node => {
      //   const model = node.getModel();
      //   return model.syncNode;
      // });

      // if (nodesWithoutPosition.length > 0) {
      //   nodesWithoutPosition.forEach(node => {
      //     node.setState('selected', true);
      //   })
      // }
      //end 选中所有没有x y 坐标的图元

      // 打开告警的图，需要处理高度
      if (this.config.topoAlarm) {
        TopoAlarmTool.show({ self: this });
      } else {
        TopoAlarmTool.hide({ self: this });
      }
      //end 打开告警的图，需要处理高度

      batchMergeComboEdges({ vm: this, graph: this.graph });
    },
    getCurrentTopoAlarmForRightRing() {
      // 实时告警服务
      getAlarmList({
        topologyId: this.currentTopoId,
        alarmLevel: this.config.alarmLevel,
        alarmType: this.config.alarmType
      }).then(res => {
        const graphTool = new GraphTool(this.graph);
        graphTool.updateElementAlarmByResourceId(res.data, {self: this});

        this.handleAggregateEdge();
      })
    },

    // 处理获取告警后多链路折叠
    handleAggregateEdge() {
      let edges = this.graph.save().edges;
      this.collapseEdges = new CollapseEdge(edges);
      if (this.config.edgeCollapse) {
        this.collapseEdges.collapseMultiEdge({ graph: this.graph });
      }
    },
    sortAndUpdateVirtualNode() {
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
      readyToSort.sort((a, b) => {
        return a.layer - b.layer;
      });
      //! this is a stupid code, but can't find a better solution.
      // *todo 这段逻辑等合入dev以后可以优化到 sortLayerOrder 函数中
      setTimeout(() => {
        this.$refs.addPhyNode?.createHostToSoftwareLink({ event: "initG6" });
        // 数值越大，越在底下
        readyToSort.forEach((item) => {
          item.node.toFront();
        });
      }, 500);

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
    },
    X1024768() {
      if (isLowResolution()) {
        const reftopoContainer = this.$refs.topoContainer;
        this.$nextTick(() => {
          if (reftopoContainer) {
            reftopoContainer.style.zoom = 1.34;
            reftopoContainer.style.height = '100vh';
          }
        })
      }
    },
  },
};
