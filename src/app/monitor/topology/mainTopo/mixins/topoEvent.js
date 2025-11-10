import G6 from "@antv/g6";
import service from "@/api/display/indicator.js";
import { lightCable, topoNodeData, floatBg } from "../../constant";
import {
  edgesToServer,
  formatBytes,
  getPosIndex,
  globalConfigApplyElement,
  isFloatImgById,
  isVirtualNode,
  renderHull,
} from "../../g6Assets/utils";
import { debounce, throttle } from "lodash";
import { getTopology } from "@/api/topology";
import alarmService from "@/api/monitor/alarmService";

export default {
  beforeDestroy() {
    window.onresize = null;
  },
  data() {
    return {
      updatingHull: false,
    };

  },
  methods: {
    mouseLeaveForTip(dom) {
      dom.innerHTML = "";
      dom.style.opacity = 0;
    },

    amendTooltipPos(model) {
      const tooltipDom = document.getElementsByClassName(
        "g6-component-tooltip"
      )[0];
      const height = parseInt(tooltipDom.getBoundingClientRect().height);
      const top = parseInt(tooltipDom.style.top);

      if (height + top > 770) {
        tooltipDom.style.top = 770 - height + "px";
      }

      if (model?.resourceId) {
        alarmService.getAlarmByResourceId(model.resourceId).then((res) => {
          if (res.data.length > 0) {
            // res.data = [{count: 999, level: 1},{count: 123, level: 2}, {count: 321, level: 3}, {count: 7899, level: 4}]
            const li = document.createElement("li");
            li.className = "tip-item";
            let valueStr = "";
            const order = Object.keys(this.__getTopoAlarmLevel())
              .map((item) => parseInt(item))
              .reverse();
            order.forEach((item) => {
              const span = document.createElement("span");
              span.className = "alarm-item";
              const findItem = res.data.filter(
                (resItem) => resItem.level === item
              )[0] || { level: item, count: 0 };
              const color = this.__getAlarmLevelColorValue(
                findItem.level.toString()
              );
              if (findItem.count) {
                span.innerHTML = `<i style="background: ${color}"> </i>${
                  findItem.count || 0
                }`;
                valueStr += span.outerHTML;
              }
            });
            li.innerHTML = `<span class="label">当前告警：</span><span class="value">${valueStr}</span>`;
            const alarmHTML = `
              <li class="tip-item" >
              </li>
                `;
            tooltipDom.children[0]?.appendChild(li);
          }
        });
      }
    },

    getTipInfo(evt) {
      if (!this.isHover) {
        return;
      }
      const { item } = evt;
      const model = item.getModel();
      const { id } = model;

      const { config, resourceId } = item.getModel();
      const mode = this.graph.getCurrentMode();

      if (resourceId && mode === "default" && !config?.hasDeleted) {
        const tipObj = {};
        let params = [];
        if (config?.tipInfo?.length > 0) {
          if (config.tipInfo.every((item) => item.checked === false)) {
            // *配置了，但又不选中，那么无事发生
            return;
          }
          params = config.tipInfo.map((item) => {
            tipObj[item.name] = { ...item };
            return item.name;
          });

          getTipValue(this);
        } else {
          // 铜缆 0 光缆 1
          const cableType = model?.config?.resourceInfo?.cableType || "0";

          service.getIndicatorConfig(model.resourceClass, "0").then((res) => {
            if (res.data) {
              const serverData = res.data
                .map((item) => ({
                  id: item.id,
                  label: item.label,
                  name: item.name,
                  checked: item.selected,
                  element: item.element,
                  dict: item.dict,
                }))
                .filter((item) => {
                  if (lightCable.includes(item.name)) {
                    return cableType === "1";
                  }
                  return true;
                });

              params = serverData.map((item) => {
                tipObj[item.name] = { ...item };
                return item.name;
              });

              let liHtml = "";
              const renderLiItem = (item) => {
                return `<li class="tip-item" data-attr="${item.name}">
                    <span class="label">${item.label}：</span><span class="value">
                      <i class="el-icon-loading tooltip-loading"></i>
                    </span>
                  </li>`;
              };

              serverData.forEach((item) => {
                if (item.checked) {
                  liHtml += renderLiItem(item);
                }
              });

              if (liHtml.length > 0) {
                const tooltipDom = document.getElementsByClassName(
                  "g6-component-tooltip"
                )[0];
                tooltipDom.innerHTML = `<ul>${liHtml}</ul>`;
                getTipValue(this);
              }
            }
          });
        }

        function getTipValue(outerSelf) {
          /**
           * g6 tooltip的生命周期：先有src\app\monitor\topology\g6Assets\tooltip.js
           * 生成html字符，等待mouseover触发后，根据字段返回处理html节点更新
           */
          const self = outerSelf;
          const tooltipDom = document.getElementsByClassName(
            "g6-component-tooltip"
          )[0];
          tooltipDom.style.opacity = 1;

          outerSelf.amendTooltipPos(model);

          service.getData(resourceId, params).then((res) => {
            const liItems = tooltipDom.children[0]?.children;
            if (res.data) {
              liItems &&
                Array.from(liItems).forEach((item) => {
                  const name = item.getAttribute("data-attr");
                  const valueDom = item.getElementsByClassName("value")[0];
                  if (tipObj[name]) {
                    if (tipObj[name].element === "ratio") {
                      // render progressbar
                      let isNumber = !isNaN(parseInt(res.data[name]));
                      let progressHTML = "";
                      let numValue = "";
                      if (isNumber) {
                        numValue = parseInt(res.data[name]);
                        progressHTML = `<div style="width: 130px;position: absolute; left: 6px; top: -42px;"
                          class="el-progress el-progress--line is-success el-progress--text-inside"
                        >
                          <div class="el-progress-bar">
                            <div class="el-progress-bar__outer" style="height: 16px; background-color: rgb(235, 238, 245);">
                              <div class="el-progress-bar__inner"
                                style="width: ${
                                  !isNaN(numValue) ? numValue + "%" : numValue
                                };min-width: 20%; max-width: 100%;"
                              >
                                <div class="el-progress-bar__innerText">
                                  ${
                                    !isNaN(numValue) ? numValue + "%" : numValue
                                  }
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>`;
                      } else {
                        numValue = "--";
                      }
                      valueDom.innerHTML = progressHTML;
                    } else if (tipObj[name].element === "meta") {
                      const dict = tipObj[name].dict;
                      const metaName = res.data[name];
                      const value = self.__getMetaLabel(metaName);
                      valueDom.innerHTML = value;
                    } else if (tipObj[name].element === "enum") {
                      const dict = tipObj[name].dict;
                      const dictValue = res.data[name];
                      const value = self.__translateByEnum(dict, dictValue);
                      const greenArr = ["启用", "在线"];
                      const redArr = ["禁用", "停用", "离线"];
                      if (greenArr.includes(value)) {
                        valueDom.innerHTML = `<span class="green-value">${value}</span>`;
                      } else if (redArr.includes(value)) {
                        valueDom.innerHTML = `<span class="red-value">${value}</span>`;
                      } else {
                        valueDom.innerHTML = value;
                      }
                    } else {
                      if (res.data[name]?.toString()?.includes("bit/s")) {
                        // unit convert
                        const size = formatBytes(res.data[name]);
                        valueDom.innerHTML = size + "/s";
                      } else {
                        valueDom.innerHTML = res.data[name] || "--";
                      }
                    }
                    if (["fromId", "toId"].includes(name)) {
                      const node = self.graph.getNodes().filter((item) => {
                        return item.getModel().resourceId === res.data[name];
                      });
                      if (node.length > 0) {
                        valueDom.innerHTML =
                          node[0].getModel().config.resourceInfo.label || "--";
                      }
                    }
                    if (valueDom.innerHTML === "") {
                      valueDom.innerHTML = "--";
                    }
                  }
                });
            } else {
              liItems &&
                liItems.forEach((item) => {
                  const valueDom = item.getElementsByClassName("value")[0];
                  valueDom.innerHTML = "--";
                });
            }

            if (tooltipDom.style.display === "none") {
              //! 当快速划过tip时，接口还在返回数据，而dom已经隐藏，这时候需要清空返回的数据内容，以便下次渲染
              self.mouseLeaveForTip(tooltipDom);
            }
          });
        }
      }
    },

    aftercreateedge(evt) {
      if (evt) {
        // 绘制的边一定是虚拟链路
        const virtualEdge = evt.edge;
        const model = virtualEdge.getModel();

        virtualEdge.update({
          config: {
            isVirtualEdge: true,
          },
          style: {
            lineWidth: 2,
            lineDash: 1,
          },
        });
      }
      // return;
      const graph = this.graph;
      let edges = this.graph.save().edges;
      if (edges.length === 0) {
        edges = this.topoData.edges;
      }

      const edgesCollect = {};
      // 收集以端点id组成key，包含链路的对象
      edges.forEach((edge, i) => {
        const model = edge;
        const currentKey = `${model.source}-${model.target}`;
        const reverseKey = `${model.target}-${model.source}`;

        if (edgesCollect[currentKey] || edgesCollect[reverseKey]) {
          if (edgesCollect[currentKey]) {
            edgesCollect[currentKey].push(edge);
          } else {
            edgesCollect[reverseKey].push(edge);
          }
        } else {
          edgesCollect[currentKey] = [edge];
        }
      });

      Object.keys(edgesCollect).forEach((item) => {
        if (edgesCollect[item].length > 1) {
          edgesCollect[item] = edgesCollect[item].map((edge) => {
            edge.type = "topo-quadratic";
            edge.shape = "topo-quadratic";
            edge.config = {
              ...edge.config,
              disableLineShape: true,
            };
            // METRO-202 【泰雷兹】图元放大且开了双向箭头后，设备间有多根链路时，阻塞链路样式偏移
            edge.style.startArrow = false;
            edge.style.endArrow = false;
            return edge;
          });

          // if (!edgesCollect[item].some(item => item.config.hasParallelEdges)) {
          G6.Util.processParallelEdges(
            edgesCollect[item],
            60,
            "topo-quadratic"
          );
          // }
        } else if (
          edgesCollect[item].length === 1 &&
          edgesCollect[item][0].type === "topo-quadratic"
        ) {
          //* item: 资源id ${model.source}-${model.target}
          // 当且仅当两点之间只有一条边，且边类型为二次曲线时
          // edgesCollect[item][0].type = "line";
          // edgesCollect[item][0].shape = "line";
          const model = edgesCollect[item][0];

          // !很神奇，这个 g6 的生命周期，是真的混乱啊
          this.$nextTick(() => {
            const edge = this.graph.findById(edgesCollect[item][0].id);
            if (edge) {
              edge.update({
                config: {
                  ...model.config,
                  disableLineShape: false,
                },
              });
            }
          });
        }
      });
    },

    createNode(evt, type, model) {
      const typeStyle = {
        normal: "topo-node",
        card: "topo-node-card",
      };
      let tempModel = {
        ...topoNodeData,
        x: parseInt(evt.x) - 25,
        y: parseInt(evt.y) - 25,
        id: `temp_${(Math.random() + 1)
          .toString(36)
          .substring(7)}_${new Date().getSeconds()}`,
        label: `未命名节点_${new Date().toLocaleTimeString().substring(3)}`,
        type: typeStyle[this.config.nodeStyle],
      };

      if (this.config.labelColor) {
        tempModel.style = {
          text: {
            color: this.config.labelColor,
          },
        };
      }

      // 示意图元
      if (type === "virtualNode") {
        // tempModel.label = `未命名示意图元_${new Date().toLocaleTimeString().substring(3)}`;
        tempModel.label = "";
        tempModel.config = {
          ...tempModel.config,
          isVirtualNode: true,
          nodeLayer: 1,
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
      this.unSaveChange = true;
      this.graph.addItem("node", tempModel);
      return tempModel;
    },

    createCombo(evt) {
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

    initTopoEvent() {
      let edgeAnchor = null;
      const graph = this.graph;
      let hoverTimer = null;
      let keyDown = null;

      const timerMouseEnter = (evt) => {
        // 泰雷兹没有tip
        return;
        if (hoverTimer) {
          clearInterval(hoverTimer);
        }

        hoverTimer = setTimeout(() => {
          this.isHover = true;
          this.getTipInfo(evt);
        }, 500);
      };

      const timerMouseLeave = () => {
        this.isHover = false;
        clearInterval(hoverTimer);
        hoverTimer = null;
      };

      graph.on("mousedown", (evt) => {
        if (evt.item) {
          const { controlPoints, style } = evt.item.getModel();

          if (controlPoints) {
            controlPoints.forEach((item, index) => {
              const distance = Math.sqrt(
                Math.pow(item.x - evt.x, 2) + Math.pow(item.y - evt.y, 2)
              );
              if (distance < 5) {
                edgeAnchor = { item: evt.item, index };
              }
            });
          }
        }
      });

      graph.on("mouseup", (evt) => {
        if (edgeAnchor) {
          const edge = edgeAnchor.item;
          const { style } = edge.getModel();
          edge.update({
            style: {
              ...style,
              lineAppendWidth: 16,
            },
          });
          edgeAnchor = null;
        }
      });

      graph.on("canvas:drop", (evt) => {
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
      });

      graph.on("canvas:dragstart", (evt) => {
        this.isDraging = true;
        // this.graph.get('canvas').set('localRefresh', false)
      });

      graph.on("canvas:dragend", (evt) => {
        this.isDraging = false;
        // this.graph.get('canvas').set('localRefresh', true)
        if (!keyDown) {
          // !没有按键按下时才会响应
          // this.$refs.topoTool.showSaveTip = true;
        }
      });

      graph.on("keydown", (evt) => {
        keyDown = evt.key;
      });

      graph.on("keyup", (evt) => {
        keyDown = null;
      });

      graph.on("canvas:mousemove", (evt) => {
        const { x, y } = evt;
        if (edgeAnchor) {
          const edge = edgeAnchor.item;
          const { style } = edge.getModel();
          edge.update({
            style: {
              ...style,
              lineAppendWidth: 0,
            },
          });
          const { controlPoints } = edge.getModel();
          controlPoints[edgeAnchor.index] = {
            ...controlPoints[edgeAnchor.index],
            x: evt.x,
            y: evt.y,
          };
          edge.update({
            controlPoints,
          });
        }
      });

      graph.on("canvas:click", (evt) => {
        const nodes = graph.findAllByState("node", "selected");
        // nodes.forEach((item) => {
        //   item.clearStates("selected");
        // });

        // ! 重新绘制链路会导致放大图元时，链路绘制偏移
        // const edges = graph.getEdges();
        // edges.forEach((item) => {
        //   const { type } = item.getModel();
        //   if (type === 'topo-polyline') {
        //     this.$nextTick(() => {
        //       item.update({})
        //     })
        //   }
        // });

        this.$refs["rightAttrBox"].toggleVisible(false);
        this.editId = null;
      });

      graph.on("node:mouseenter", (evt) => {
        // 处理 tooltip 中的数据展示
        const name = evt.target.get("name");

        timerMouseEnter(evt);

        const { item } = evt;
        const { id } = item.getModel();
        if (id) {
          if (!isVirtualNode(item.getModel()) && !id.includes(floatBg)) {
            item.toFront();
          }
        }
        graph.setItemState(item, "hover", true);

        // const edges = item.getEdges();
        // edges.forEach((edge) => {
        //   edge.toBack();
        // });
        // this.sortLayerOrder();
      });

      const tooltipDom = document.getElementsByClassName(
        "g6-component-tooltip"
      )[0];
      graph.on("node:mousemove", (evt) => {
        this.amendTooltipPos();
      });

      graph.on("node:mouseleave", (evt) => {
        timerMouseLeave();

        const { item } = evt;
        if (tooltipDom) {
          // !快速滑动时，动画的延迟会让前后数据重叠，所以，直接干掉数据节点,调试tooltip数据时，建议注释下行代码
          this.mouseLeaveForTip(tooltipDom);
        }
      });

      graph.on("node:dragstart", (evt) => {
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
      });

      // graph.on("node:drag", (evt) => {
      //   const { item } = evt;
      //   console.log('item.', item.shouldUpdate, item);
      // })

      graph.on("node:dragend", (evt) => {
        this.unSaveChange = true;
        this.isDraging = false;
        const { item } = evt;
        const model = item.getModel();
        const { id, x, y, parentId, config } = model;

        if (config?.isLock === false || model?.isLock === false) {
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

        this.sortLayerOrder();
        this.graph.getEdges().map((item) => {
          item.enableCapture(true);
        });

        // this.updateCurrentHull();
      });

      graph.on("node:click", (evt) => {
        const currentMode = graph.getCurrentMode();
        const { item: node } = evt;
        if (currentMode === "default") {
          // graph.setItemState(node, "selected", !node.hasState("selected")); // 切换选中
        }

        if (evt.target.get("name").includes("alarm-")) {
          const model = node.getModel();
          this.openCurrAlarmDialog(model.resourceId);
        }
      });

      graph.on("node:dblclick", (evt) => {
        const { item } = evt;
        const { id, config, resourceId, resourceClass } = item.getModel();

        const mode = this.graph.getCurrentMode();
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
        }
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
                    leftTree.nodeClick({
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
          const ifTargetMeta = [
            "database",
            "middleware",
            "ipDevice",
            "hubDevice",
            "macDevice",
            "unknownSwitch",
          ].some((target) => this.__isMeta(resourceClass, target));

          if (resourceId && !ifTargetMeta && !config?.hasDeleted) {
            this.openResourcePerformanceDialog(
              resourceClass,
              resourceId,
              "performance"
            );
          }
        } else if (mode === "editNode") {
          // 编辑态todo

          this.$refs["rightAttrBox"].toggleVisible(item.getModel());
          this.editId = id;
        }
      });

      graph.on("edge:click", (evt) => {
        const { item, target } = evt;
        const model = item.getModel();
        if (!model.isComboEdge) {
          graph.setItemState(item, "selected", !item.hasState("selected")); // 切换选中
        }

        if (evt.target.get("name").includes("edge-alarm-")) {
          const model = item.getModel();
          this.openCurrAlarmDialog(model.resourceId);
        }
      });

      graph.on("edge:dblclick", (evt) => {
        // evt.target = circle 删除 = path 打开编辑态
        const { item } = evt;
        const model = item.getModel();
        let { controlPoints = [] } = model;

        // get anchor
        const mode = this.graph.getCurrentMode();
        const targetName = evt.target.get("name");

        // 编辑态
        if (mode === "editNode") {
          // 双击链路的特殊逻辑
          if (model.type.includes("polyline")) {
            // 根据实际节点位置更新posindex
            const group = item.getContainer();
            const shape = group
              .get("children")
              .filter((item) => item.get("name") === "edge-shape")[0];
            const lineDash = model.style.lineDash === 1 ? 1 : [4];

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
                  lineDash,
                },
                controlPoints,
              });
            }
          }
          // 双击链路的一般逻辑
          if (model.isComboEdge) {
            this.$message.warning("分组连线不可编辑");
            return;
          }
          const result = edgesToServer([item], false)[0];
          this.$refs["rightAttrBox"].toggleVisible(result, this.config);
          this.editId = model.id;
        } else {
          // 运行态
          if (model.resourceId && model.resourceClass) {
            this.openResourcePerformanceDialog(
              model.resourceClass,
              model.resourceId,
              "performance"
            );
          }
        }
      });

      graph.on("edge:mouseenter", (evt) => {
        timerMouseEnter(evt);
      });

      graph.on("edge:mouseleave", (evt) => {
        timerMouseLeave();

        const { item } = evt;
        // !快速滑动时，动画的延迟会让前后数据重叠，所以，直接干掉数据节点,调试tooltip数据时，建议注释下行代码
        if (tooltipDom) {
          this.mouseLeaveForTip(tooltipDom);
        }
        // item.update({
        //   anchorPos: null,
        // });
        this.graph.getCombos()?.map((item) => {
          item.toBack();
        });
      });

      graph.on("edge:mousemove", (evt) => {
        const { item, x, y } = evt;
        const model = item.getModel();
        const mode = this.graph.getCurrentMode();

        if (
          mode === "editNode"
          // && this.editId === model.id
        ) {
          // item.update({
          //   anchorPos: { x, y },
          // })
        }
      });

      graph.on("combo:click", (evt) => {
        const { item } = evt;
        const name = evt.target.get("name");
        const { id: comboId, config } = item.getModel();
        const comboChildren = item.getNodes();
        const comboChildrenIds = comboChildren.map((c) => c.getModel().id);
        if (name === "combo-marker-shape") {
          this.graph.collapseExpandCombo(item);
          const group = item.getContainer();
          const selectedRect = group.findAll(
            (ele) => ele.get("name") === "combo-selected-rect"
          );
          if (selectedRect.length > 0) {
            selectedRect.map((item) => {
              group.removeChild(item);
            });
            this.graph.focusItem(config.selectedItem);
            config.selectedItem.setState("selected", true);
          }
          const collapsed = !config.collapsed;
          item.update({
            config: {
              ...config,
              collapsed: !config.collapsed,
              selectedItem: null,
            },
          });
          // 点击编辑不要选中
          // setTimeout(() => {
          //   item.setState("selected", false);
          // }, 0)

          if (collapsed) {
            // 收起
            const virtualEdges = item.getEdges();
            const allEdges = graph.getEdges();
            const virtualEdgeObjs = {};
            virtualEdges.forEach((ve) => {
              const model = ve.getModel();
              let edges = null;
              if (model.source == comboId || model.target == comboId) {
                // 逻辑链路和combo相连
                if (model.source == comboId) {
                  edges = allEdges.filter((edge) => {
                    return (
                      edge.getModel().toId == model.target &&
                      comboChildrenIds.includes(edge.getModel().fromId + "")
                    );
                  });
                } else {
                  edges = allEdges.filter((edge) => {
                    return (
                      edge.getModel().fromId == model.source &&
                      comboChildrenIds.includes(edge.getModel().toId + "")
                    );
                  });
                }
              } else {
                edges = allEdges.filter((edge) => {
                  return (
                    edge.getModel().fromId == model.source &&
                    edge.getModel().toId == model.target
                  );
                });
              }
              if (!virtualEdgeObjs[model.source + "#" + model.target]) {
                virtualEdgeObjs[model.source + "#" + model.target] = {
                  model,
                  edges,
                };
              }
            });

            for (const key of Object.keys(virtualEdgeObjs)) {
              const edges1 = virtualEdgeObjs[key].edges;
              const model = virtualEdgeObjs[key].model;
              const reverseKey = key.split("#")[1] + "#" + key.split("#")[0];
              const edges2 = virtualEdgeObjs[reverseKey]?.edges || [];
              const finallEdges = [...edges1, ...edges2];
              let maxLevel = 0;
              let alarmCount = 0;
              finallEdges.forEach((edge) => {
                const eModel = edge.getModel();
                if (eModel.maxLevel > maxLevel) {
                  maxLevel = eModel.maxLevel;
                }
                alarmCount += eModel.alarmCount;
              });
              model.attrs = {
                maxLevel,
                alarmCount,
                collapsedEdges: true,
              };
            }
          }
        }

        item.toBack();
      });

      graph.on("combo:dblclick", (evt) => {
        const { item } = evt;
        const { config, collapsed, id } = item.getModel();
        if (this.$refs["topoTool"].isEdit) {
          this.$refs["rightAttrBox"].toggleVisible(item.getModel());
          this.editId = id;
        }
        this.sortLayerOrder(() => {
          // http://192.168.7.24:8585/browse/NMS2-963
          // this.graph.emit('afterrender');
        });
      });

      graph.on("combo:dragstart", (evt) => {
        // this.graph.get('canvas').set('localRefresh', false)
      });

      graph.on("combo:dragend", (evt) => {
        this.$refs.topoTool.showSaveTip = true;
        this.unSaveChange = true;
        // this.graph.get('canvas').set('localRefresh', true)
        const { item } = evt;
        const { x, y, id } = item.getModel();
        // item.update({ x: parseInt(x), y: parseInt(y) });

        this.sortLayerOrder();

        if (this.$refs["rightAttrBox"]?.$refs["comboEdit"]) {
          this.$refs["rightAttrBox"]?.$refs["comboEdit"]?.updateForm(
            item.getModel()
          );
          this.editId = id;
        }

        // !need optimized
        // this.updateCurrentHull();
      });

      graph.on("combo:mousemove", (evt) => {});

      // graph.on("combo:mouseleave", (evt) => {
      // })

      // 右键事件的统一入口 src\app\monitor\topology\mainTopo\mixins\contextmenu\index.js@onContextmenu
      graph.on("contextmenu", (evt) => {
        this.onContextmenu(evt);
      });

      graph.on("aftercreateedge", (evt) => {
        // 处理层级
        if (evt) {
          evt.edge.toBack();
        }
        // 调用了该方法以后，会将所有的 edge.type 描述为 "quadratic" 属性
        this.aftercreateedge(evt);

        // 数据已经更新，刷新视图
        this.graph.getEdges().map((item) => {
          item.update({});
        });
      });

      let viewTimer = null;
      graph.on("viewportchange", (evt) => {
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
        this.tempCanvasPos.zoom = matrix[0];
        this.tempCanvasPos.canvasX = matrix[6];
        this.tempCanvasPos.canvasY = matrix[7];

        if (evt.action === "zoom") {
          const currentZoom = this.graph.getZoom();

          if (!viewTimer) {
            viewTimer = setTimeout(() => {
              viewTimer = null;
              this.graph.getNodes().forEach((node) => {
                node.update({});
              });
              this.graph.getEdges().forEach((edge) => {
                edge.update({});
              });
              // udpate hull
              // this.updateCurrentHull();
              // end udpate hull

              clearTimeout(viewTimer);
            }, 500);
          }
          // this.graph.get('canvas').set('localRefresh', false)
          //! save changeData不能频繁调用，有严重的性能问题
          // const nowData = this.graph.save();
          // this.graph.changeData(nowData);
          this.sortLayerOrder();
        }
      });

      // 全局动画完成后触发
      graph.on("afteranimate", (evt) => {
        this.graph.fitView([50,50,100,50], false, true);
        console.log(`☢️ ~ initTopoEvent ~ this.graph.fitView:`, this.graph.fitView)
        this.changeLoading(false);
      });

      // graph.on('afterupdateitem', debounce((e) => {
      // }, 500));

      graph.on("wheelzoom", (evt) => {
        // this.$refs.topoTool.showSaveTip = true;
        if (tooltipDom) {
          this.mouseLeaveForTip(tooltipDom);
        }
      });

      // 保留方案，用于处理链路 changedata 时，线头冒出来
      // graph.on("beforechangedata", (evt) => {
      //   this.graph.getEdges().forEach(item => {
      //     item.hide();
      //   })
      // })

      // graph.on("afterchangedata", (evt) => {
      //   setTimeout(() => {
      //     this.graph.getEdges().forEach(item => {
      //       item.show();
      //     })
      //   }, 700)
      // })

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


      window.onresize = () => {
        if (!graph || graph.get("destroyed")) return;
        const container = document.getElementById("mountNode");
        if (!container || !container.scrollWidth || !container.scrollHeight)
          return;
        graph.changeSize(container.scrollWidth, container.scrollHeight);
      };

      this.sortLayerOrder();
    },

    // NMS2-6802删除链路故障修复 两个节点之间多条链路删除剩最后一条时候，链路由曲线自动变为直线
    updateEdgeTypeToLine(deletedEdge) {
      const sourceId = deletedEdge.source;
      const targetId = deletedEdge.target;
      const edges = this.graph
        .getEdges()
        .map((item) => item.getModel())
        .filter((edge) => {
          return (
            (edge.source === sourceId && edge.target === targetId) ||
            (edge.source === targetId && edge.target === sourceId)
          );
        });
      if (edges.length === 1 && edges[0].shape === "topo-quadratic") {
        const leftEdge = this.graph.findById(edges[0].id);
        this.graph.updateItem(leftEdge, {
          shape: "topo-line",
          type: "topo-line",
          config: {
            disableLineShape: false,
          },
        });
        leftEdge.update({});
      }
    },

    sortLayerOrder(fn) {
      setTimeout(() => {
        // this.graph.getCombos()?.forEach(item => {
        //   item.toBack();
        // })
        if (!this.graph) {
          return;
        }
        const combosCount = this.graph.getCombos()?.length;
        if (!this.isDraging && combosCount > 0) {
          this.graph.updateCombos();
        }
        if (fn) {
          fn();
        }
        // this.graph.get('canvas').set('localRefresh', true)
        this.graph.getEdges()?.forEach((item) => {
          item.toBack();
        });
        this.graph.getCombos()?.forEach((item) => {
          item.toBack();
        });

        this.graph.getNodes()?.forEach((item) => {
          const model = item.getModel();
          if (model.id.includes(floatBg)) {
            item.toBack();
          }
        });
      }, 800);
    },
    updateCurrentHull() {
      if (this.currentHull && !this.updatingHull) {
        setTimeout(() => {
          this.currentHull = renderHull(
            this.graph,
            this.currentHull.members?.map((m) => m.getModel().id) || [],
            [],
            this.config
          );
          this.updatingHull = false;
        }, 50);
        this.updatingHull = true;
      }
    },
  },
};
