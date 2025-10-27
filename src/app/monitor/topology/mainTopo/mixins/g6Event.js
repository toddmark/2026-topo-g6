import { groupBy } from "lodash";
import { getTopology } from "@/api/topology";
import { getObject } from "@/utils/index";
import { floatBg, nodeLabelOptions } from "../../constant";
import { getTopoNodeData } from "../../config";
import {
  globalConfigApplyElement,
  isVirtualNode,
  isFloatImgById,
  edgesToServer,
  getPosIndex,
  shouldInteraction,
  floatImageTool,
} from "../../g6Assets/utils";
import { isNodeDiseditable } from "../utils";

export default {
  data() {
    return {
      edgeAnchor: null,
      hoverTimer: null,
      viewTimer: null,
    };
  },
  methods: {
    createNode(evt, type, model) {
      this.unSaveChange = true;
      const typeStyle = {
        normal: "topo-node",
        card: "topo-node-card",
      };
      const nodeParams = {
        x: parseInt(evt.x) - 25,
        y: parseInt(evt.y) - 25,
        type: typeStyle[this.config.nodeStyle],
      };

      let tempModel = getTopoNodeData({ type, nodeParams });

      if (this.config.labelColor) {
        tempModel.style = {
          text: {
            color: this.config.labelColor,
          },
        };
      }

      if (model) {
        tempModel = {
          ...tempModel,
          ...model,
          label: "",
        };
      }
      tempModel = globalConfigApplyElement(tempModel, this.config);

      if ("virtualNode" === type) {
        tempModel.config.nodeLabelType = nodeLabelOptions[0].value;
      }

      this.graph.addItem("node", tempModel);
      return tempModel;
    },

    createCombo(evt) {
      this.unSaveChange = true;
      const comboId = `temp_${(Math.random() + 1)
        .toString(36)
        .substring(7)}_${new Date().getSeconds()}`;
      const model = {
        id: comboId,
        label: `未命名组_${new Date().toLocaleTimeString().substring(0)}`,
        showLabel: true,
        x: parseInt(evt.x),
        y: parseInt(evt.y),
        config: {
          labelPos: "outer",
          labelDir: "mid-bottom",
          fontSize: 12,
        },
        labelCfg: {
          style: { fill: this.config.labelColor },
        },
      };

      this.graph.createCombo(model, []);
      this.graph.updateCombos();
    },
    canvasDrop(evt) {
      const type = this.$refs["topoTool"]?.dragElementType;
      switch (type) {
        case "node":
        case "virtualNode":
          this.createNode(evt, type);
          break;
        case "combo":
          this.createCombo(evt);
          break;
      }
    },

    canvasDragstart(evt) {
      this.isDraging = true;
      // this.graph.get('canvas').set('localRefresh', false)
    },

    mousedown(evt) {
      if (evt.item) {
        const { controlPoints, style } = evt.item.getModel();

        if (controlPoints) {
          controlPoints.forEach((item, index) => {
            const distance = Math.sqrt(
              Math.pow(item.x - evt.x, 2) + Math.pow(item.y - evt.y, 2)
            );
            if (distance < 5) {
              this.edgeAnchor = { item: evt.item, index };
              floatImageTool(this.graph).disableInteract();
            }
          });
        }
      }
    },

    mouseup(evt) {
      if (this.edgeAnchor) {
        const edge = this.edgeAnchor.item;
        const { style } = edge.getModel();
        edge.update({
          style: {
            ...style,
            lineAppendWidth: 16,
          },
        });
        this.edgeAnchor = null;
        floatImageTool(this.graph).enableInteract();
        floatImageTool(this.graph).toBack();

      }
    },

    canvasMousemove(evt) {
      const { x, y } = evt;
      if (this.edgeAnchor) {
        const edge = this.edgeAnchor.item;
        const { style } = edge.getModel();
        edge.update({
          style: {
            ...style,
            lineAppendWidth: 0,
          },
        });
        const { controlPoints } = edge.getModel();
        controlPoints[this.edgeAnchor.index] = {
          ...controlPoints[this.edgeAnchor.index],
          x: evt.x,
          y: evt.y,
        };
        edge.update({
          controlPoints,
        });

        this.graph.getNodes().forEach((node) => {
            const model = node.getModel();
            if(isFloatImgById(model.id) ){
              node.toBack();
            }
        });
      }
    },

    canvasClick(evt) {
      const nodes = this.graph.findAllByState("node", "selected");
      this.$refs["rightAttrBox"].toggleVisible(false);
      this.editId = null;
    },

    nodeMouseenter(evt) {
      // 处理 tooltip 中的数据展示
      const name = evt.target.get("name");

      this.timerMouseEnter(evt);

      const { item } = evt;
      const { id } = item.getModel();
      if (id) {
        if (!isVirtualNode(item.getModel()) && !id.includes(floatBg)) {
          item.toFront();
        }
      }
      this.graph.setItemState(item, "hover", true);
    },
    nodeDragstart(evt) {
      this.isDraging = true;
      const { item } = evt;
      const { id, parentId } = item.getModel();
      this.nowDrag = item;
      // if (isFloatImgById(id)) {
      //   item.toBack();
      // }
      item.toFront();
      this.sortLayerOrder();
      this.graph.getEdges().map((item) => {
        // 是否拾取及触发该元素的交互事件。
        item.enableCapture(false);
      });
    },
    nodeDragend(evt) {
      this.unSaveChange = true;
      this.isDraging = false;
      const { item } = evt;
      const { id, x, y, parentId, config } = item.getModel();
      if (!config?.isLock) {
        this.$refs.topoTool.showSaveTip = true;
      }

      // keycode 处理在分组中拖拽不灵敏的情况
      // this.graph.updateCombos();

      // 这里设计不好，如果节点种类很多，需要考虑给节点注册 updateForm 事件，这样直接触发就可以，不用 if else 了
      if (isFloatImgById(id)) {
        this.$refs["rightAttrBox"]?.$refs["floatImgNode"]?.updateForm(
          item.getModel()
        );
        const floatImgList = this.config.backgroundSet.floatImg;
        const currentImg = floatImgList.filter((item) => item.id === id)[0];
        if (currentImg) {
          currentImg.x = x;
          currentImg.y = y;
        }
        if (this.$refs["rightAttrBox"]?.$refs["floatImgNode"]) {
          this.editId = id;
        }
        setTimeout(() => {
          item.toBack();
        }, 100);
      } else {
        this.$refs["rightAttrBox"]?.$refs["nodeEdit"]?.updateForm(
          item.getModel()
        );
        if (this.$refs["rightAttrBox"]?.$refs["nodeEdit"]) {
          this.editId = id;
        }
      }

      item.getEdges().map((item) => {
        item.update({});
      });

      // this.sortLayerOrder();
      this.graph.getEdges().map((item) => {
        item.enableCapture(true);
      });

      this.updateCurrentHull();

      // console.log('evt',evt.item);
      // const combo = this.graph.findById(evt.item.getModel().parentId);
      // console.log(`☢️ ~ nodeDragend ~ combo:`, combo.getContainer().getBBox())
      // const allChildren = evt.item.getContainer().getChildren();

      // // 遍历item并统计item.getBBox()返回的minX minY maxX maxY的值，找出最大和最小的
      // let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      // allChildren.forEach(child => {
      //   const bbox = child.getBBox();
      //   minX = Math.min(minX, bbox.minX);
      //   minY = Math.min(minY, bbox.minY);
      //   maxX = Math.max(maxX, bbox.maxX);
      //   maxY = Math.max(maxY, bbox.maxY);
      // });
      // console.log('Bounding box stats - minX:', minX, 'minY:', minY, 'maxX:', maxX, 'maxY:', maxY);

    },
    nodeClick(evt) {
      if (!shouldInteraction({ self: this })) {
        return;
      }
      const currentMode = this.graph.getCurrentMode();
      const { item: node } = evt;

      if (evt.target.get("name").includes("alarm-")) {
        const model = node.getModel();
        if (isVirtualNode(model)) {
          // 示意节点拓扑右上角需要过滤示意关联的拓扑图中的所有资源告警
          const topologyId = model.config?.virtualNode?.id;
          getTopology(topologyId).then((res) => {
            if (res.status === 200) {
              const { elements } = res.data;
              const allResourceIds = elements
                .filter((item) => !!item.resourceId)
                .map((item) => item.resourceId);
              this.openCurrAlarmDialog(allResourceIds.join(","));
            }
          });
        } else {
          this.openCurrAlarmDialog(model.resourceId, {model});
        }
      }
    },

    nodeDblclick(evt) {
      if (!shouldInteraction({ self: this })) {
        return;
      }

      const { item } = evt;
      const model = item.getModel();
      const { id, config, resourceId, resourceClass } = model;

      const mode = this.graph.getCurrentMode();
      if (mode === "default") {
        // 运行态todo
        if (config?.isVirtualNode) {
          const leftTree = this.getLeftTree();
          if (config.virtualNode) {
            const { id, isLeaf } = config.virtualNode;
            // if (!this.hasSubnetAuth()) {
            //   this.$errorTip("没有【子网拓扑】权限!")
            //   return;
            // }
            if (id) {
              getTopology(id).then((res) => {
                if (res.status === 200) {
                  leftTree?.nodeClick({
                    id,
                    isLeaf,
                  });
                } else {
                  this.$errorTip(res.message);
                }
              });
            }
          }
        }

        // 数据库、中间件先去掉“性能详情”按钮，外加未知设备
        const ifTargetMeta = ["device", "MongoDB", "Nacos", "HBase", "Mosquitto", "Kafka", "InfluxDB"].some(
          (target) => this.__isMeta(resourceClass, target) && !['snmpDevice'].includes(resourceClass)
        );

        if (resourceId && !ifTargetMeta && !config?.hasDeleted) {
          const resourceInfo = getObject(model.config?.resourceInfo);

          this.openResourcePerformanceDialog(
            resourceClass,
            resourceId,
            "performance",
            {
              label: resourceInfo.label,
              ip: resourceInfo.ip,
            }
          );
        }
      } else if (mode === "editNode" || mode === "editEdge") {
        // 编辑态todo
        if (config?.hasDeleted) {
          this.$hiteConfirm("当前资源已删除，是否选择删除图元?", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(() => {
              this.deleteElementIds.push(parseInt(id));
              this.graph.removeItem(item);
              this.$message({
                type: "success",
                message: "删除成功!",
              });
            })
            .catch(() => {
              this.$message({
                type: "info",
                message: "已取消删除",
              });
            });
          return false;
        } else if (isNodeDiseditable({ model })) {
          return false;
        }

        this.$refs["rightAttrBox"].toggleVisible(item.getModel());
        this.editId = id;
      }
    },
    edgeClick(evt) {
      if (!shouldInteraction({ self: this })) {
        return;
      }
      const { item, target } = evt;
      const model = item.getModel();
      if (!model.isComboEdge) {
        this.graph.setItemState(item, "selected", !item.hasState("selected")); // 切换选中
      }

      if (model.isAggregate) {
        return;
      }
      if (evt.target.get("name").includes("edge-alarm-")) {
        const model = item.getModel();
        this.openCurrAlarmDialog(model.resourceId, {model});
      }
    },
    async edgeDblclick(evt) {
      if (!shouldInteraction({ self: this })) {
        return;
      }
      // evt.target = circle 删除 = path 打开编辑态
      const { item } = evt;
      const model = item.getModel();
      let { controlPoints = [] } = model;

      // get anchor
      const mode = this.graph.getCurrentMode();
      const targetName = evt.target.get("name");
      // 编辑态
      if (mode === "editNode") {
        // 双击链路的一般逻辑
        if (model.type.includes("polyline")) {
          // 根据实际节点位置更新posindex
          const group = item.getContainer();
          const shape = group
            .get("children")
            .filter((item) => item.get("name") === "edge-shape")[0];
          // const lineDash = model.style.lineDash === 1 ? 1 : [4];

          controlPoints = controlPoints.map((item) => {
            const posIndex = getPosIndex(item, shape);
            return {
              ...item,
              posIndex,
            };
          });

          if (targetName === "edge-shape") {
            const group = item.getContainer();
            const shape = group
              .get("children")
              .filter((item) => item.get("name") === "edge-shape")[0];
            const posIndex = getPosIndex(evt, shape);

            controlPoints.push({ x: evt.x, y: evt.y, posIndex });
            controlPoints.sort((a, b) => {
              return a.posIndex - b.posIndex;
            });

            item.update({
              controlPoints,
            });
          } else {
            //exist anchor and remove. eg: parseInt("0-pointer-anchor")
            const index = parseInt(evt.target.get("name"));
            controlPoints.splice(index, 1);
            item.update({
              style: {
                ...model.style,
                // lineDash,
              },
              controlPoints,
            });
          }
        }
        // 双击链路的特殊逻辑
        if (model.isComboEdge) {
          this.$message.warning("分组连线不可编辑");
          return;
        }
        const result = edgesToServer([item], false)[0];
        this.$refs["rightAttrBox"].toggleVisible(result, this.config);
        this.editId = model.id;
      } else if (mode === "editEdge") {
        const result = edgesToServer([item], false)[0];
        this.$refs["rightAttrBox"].toggleVisible(result, this.config);
        this.editId = model.id;
        return;
      } else {
        // 运行态
        if (model.resourceId && model.resourceClass) {
          const resourceInfo = getObject(model.config?.resourceInfo);

          this.openResourcePerformanceDialog(
            model.resourceClass,
            model.resourceId,
            "performance",
            {
              label: resourceInfo.label,
            }
          );
          const formName = this.__getMetaForm(
            model.resourceClass,
            "RESOURCE",
            "performance"
          );
          const { resourceStatus, res } = await this.$isResourceDeleted({
            form: formName,
            id: model.resourceId,
          });

          if (resourceStatus === 'exist') {
            this.openResourcePerformanceDialog(
              model.resourceClass,
              model.resourceId,
              "performance"
            );
          } else {
            this.$errorTip("资源已删除");
          }
        }
      }
      setTimeout(() => {
        floatImageTool(this.graph).toBack();
      }, 0);

    },

    viewportchange(evt) {
      let matrix = evt.matrix;

      let rulerScale = 5 * matrix[0].toFixed(2);
      if (rulerScale < 1) {
        rulerScale = 1;
      }

      const vueHDom = document.getElementsByClassName("vue-ruler-h")[0];
      const hChildren = vueHDom.children;
      // hChildren.forEach((span, index) => {
      //   span.innerHTML = Math.round(index * rulerScale);
      // })

      const vueVDom = document.getElementsByClassName("vue-ruler-v")[0];
      const vChildren = vueVDom.children;
      // vChildren.forEach((span, index) => {
      //   span.innerHTML = Math.round(index * rulerScale);
      // })

      if (this.config) {
        this.config.zoom = matrix[0];
        this.config.canvasX = matrix[6];
        this.config.canvasY = matrix[7];
      }
      // this.tempCanvasPos.zoom = matrix[0];
      // this.tempCanvasPos.canvasX = matrix[6];
      // this.tempCanvasPos.canvasY = matrix[7];

      if (evt.action === "zoom") {
        if (!this.viewTimer) {
          this.viewTimer = setTimeout(() => {
            // const nowData = this.graph.save();
            // this.graph.changeData(nowData);
            // this.graph.getNodes().forEach(node => {
              // node.update({});
            // })
            this.graph.getEdges().forEach(edge => {
              edge.update({});
            })
            this.viewTimer = null;

            // udpate hull
            this.updateCurrentHull();
            // end udpate hull

            clearTimeout(this.viewTimer);
          }, 500);
        }
        this.sortLayerOrder();
      }
    },

    removeDuplicationResourceWhenSave({ topologySaveData }) {
      //validate same resourid
      const groupByResourceId = groupBy(
        topologySaveData.elements.filter((item) => item.type !== "virtualNode" && item.resourceId),
        ({ resourceId }) => resourceId
      );
      const groupLineByResourceId = groupBy(
        topologySaveData.lines.filter((item) => item.resourceId),
        ({ resourceId }) => resourceId
      );

      for (let item in groupByResourceId) {
        if (item && groupByResourceId[item].length > 1) {
          console.error(
            "保存时触发的重复IP",
            groupByResourceId[item][0].ip,
            `重复数量：${groupByResourceId[item].length}个`,
            `移除${groupByResourceId[item].length - 1}个`
          );

          const needRemoveDuplicate = [];
          groupByResourceId[item].forEach((nodeData, index) => {
            const node = this.graph.findById(nodeData.id);
            if (index > 0) {
              // 同资源有一个以上的图元，说明资源有重复
              needRemoveDuplicate.push(nodeData.id || nodeData.tempId);
            }
          });
          // 默认删除 id 数字比较大的
          topologySaveData.elements = topologySaveData.elements.filter(
            (item) => !needRemoveDuplicate.includes(item.id || item.tempId)
          );
          this.deleteElementIds.push(...needRemoveDuplicate);
        }
      }

      for (let item in groupLineByResourceId) {
        if (item && groupLineByResourceId[item].length > 1) {
          console.error(
            "保存时触发的重复ID",
            groupLineByResourceId[item][0].id,
            `重复数量：${groupLineByResourceId[item].length}个`,
            `移除${groupLineByResourceId[item].length - 1}个`
          );

          const needRemoveDuplicate = [];
          groupLineByResourceId[item].forEach((nodeData, index) => {
            const node = this.graph.findById(nodeData.id);
            if (index > 0) {
              // 同资源有一个以上的图元，说明资源有重复
              needRemoveDuplicate.push(nodeData.id || nodeData.tempId);
            }
          });
          // 默认删除 id 数字比较大的
          topologySaveData.lines = topologySaveData.lines.filter(
            (item) => !needRemoveDuplicate.includes(item.id || item.tempId)
          );
          this.deleteLineIds.push(...needRemoveDuplicate);
        }
      }
    },
  },
};
