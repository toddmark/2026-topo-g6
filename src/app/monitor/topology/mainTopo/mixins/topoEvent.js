import G6 from "@antv/g6";
import service from "@/api/display/indicator.js";
import DebounceUtil from "@/utils/lodash/debounceUtil";
import { lightCable, floatBg, noTipValue } from "../../constant";
import {
  edgesToServer,
  formatBytes,
  isFloatImgById,
  isVirtualNode,
  renderHull,
} from "../../g6Assets/utils";
import { debounce, get, set, throttle } from "lodash";
import { getTopology } from "@/api/topology";
import alarmService from "@/api/monitor/alarmService";
import g6Event from "./g6Event";
import EdgeTool from "../../g6Class/edge.c";

export default {
  mixins: [g6Event],
  data() {
    return {
      updatingHull: false,
      tempCanvasPos: {
        zoom: "",
        canvasX: "",
        canvasY: "",
      },
      debounceUtil: new DebounceUtil(),
    };
  },
  created() {
    this.debounceUtil.add(this.zoomHandler, 500);
  },
  beforeDestroy() {
    this.debounceUtil.remove(this.zoomHandler);
    window.onresize = null;
  },
  methods: {
    mouseLeaveForTip(dom) {
      dom.innerHTML = "";
      dom.style.opacity = 0;
    },

    amendTooltipPos(model, options) {
      const canvasDom = document.getElementsByClassName(
        "main-topo-container"
      )[0];
      const tooltipDom = document.getElementsByClassName(
        "g6-component-tooltip"
      )[0];
      const width = parseInt(tooltipDom.getBoundingClientRect().width);
      const height = parseInt(tooltipDom.getBoundingClientRect().height);
      const top = parseInt(tooltipDom.style.top);
      const left = parseInt(tooltipDom.style.left);

      if (left + width > canvasDom.clientWidth) {
        tooltipDom.style.left = canvasDom.clientWidth - width + "px";
      }

      if (height + top > 770) {
        tooltipDom.style.top = 770 - height + "px";
      }

      if (model?.resourceId) {
        this.handleCurrentAlarm(model, options);
      }
    },

    handleCurrentAlarm(model, options) {
      let ifHasCurrentAlarm = false;
      if (options?.menu) {
        ifHasCurrentAlarm = options.menu.some((item) => item.name === "currentAlarm" && item.checked);
      }
      if (!ifHasCurrentAlarm) {
        return;
      }
      const containerTipDom = document.getElementsByClassName("g6-component-tooltip")[0];
      const currentAlarmTipDom = Array.from(containerTipDom.firstElementChild.children)
      .find(item => item.getAttribute("data-attr") === "currentAlarm");

      alarmService.getAlarmByResourceId(model.resourceId).then((res) => {
        if (res.data.length > 0) {
          // res.data = [{count: 999, level: 1},{count: 123, level: 2}, {count: 321, level: 3}, {count: 7899, level: 4}]
          // const li = document.createElement("li");
          // li.className = "tip-item";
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
          if (currentAlarmTipDom) {
            const valueDom = currentAlarmTipDom.querySelector(".value");
            valueDom.innerHTML = valueStr;
          }
          // li.innerHTML = `<span class="label">当前告警：</span><span class="value">${valueStr}</span>`;
          // options.tooltipDom.children[0]?.appendChild(li);
        } else {
          // 移除单条tip item dom
          const valueDom = currentAlarmTipDom.querySelector(".value");
          valueDom.innerHTML = '--';
        }
      });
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

          getTipValue(this, {menu: config.tipInfo});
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
                getTipValue(this, {menu: serverData});
              }
            }
          });
        }

        function getTipValue(outerSelf, options) {
          /**
           * g6 tooltip的生命周期：先有src\app\monitor\topology\g6Assets\tooltip.js
           * 生成html字符，等待mouseover触发后，根据字段返回处理html节点更新
           */
          const self = outerSelf;
          const tooltipDom = document.getElementsByClassName(
            "g6-component-tooltip"
          )[0];
          tooltipDom.style.opacity = 1;

          outerSelf.amendTooltipPos(model, options);

          // http://192.168.7.24:8585/browse/NMS2-11427
          if(params.includes('label') && !params.includes('aliasLabel')) {
            params.push('aliasLabel')
          }

          service.getData(resourceId, params).then((res) => {
            if (!tooltipDom.firstElementChild) {
              return;
            }
            const liItems = Array.from(tooltipDom.firstElementChild?.children).filter(
              (item) => !noTipValue.includes(item.getAttribute("data-attr"))
            );
            if (res.data) {
              liItems &&
                liItems.forEach((item) => {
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
                                };min-width: 25%; max-width: 100%;"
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
                        valueDom.textContent = value;
                      }
                    } else {
                      if (res.data[name]?.toString()?.includes("bit/s")) {
                        // unit convert
                        const size = formatBytes(res.data[name]);
                        valueDom.textContent = size + "/s";
                      } else {
                        valueDom.textContent = res.data[name] || "--";
                      }
                    }

                    // 将 fromId/toId 对应的 resourceId 反显为节点名称
                    if (["fromId", "toId"].includes(name)) {
                      const node = self.graph.getNodes().filter((item) => {
                        return item.getModel().resourceId === res.data[name];
                      });
                      if (node.length > 0) {
                        valueDom.innerHTML =
                          node[0].getModel().config.resourceInfo.label || "--";
                      }
                    }
                    // 优先使用别名作为标签展示，若别名不存在则回退到原始标签或占位符
                    if (name === 'label') {
                      if (res.data.aliasLabel) {
                        valueDom.innerHTML = res.data.aliasLabel;
                      } else {
                        valueDom.innerHTML = res.data.label || "--";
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
          labelCfg: { refY: 0 },
          style: {
            lineWidth: 2,
            lineDash: 1,
          },
        });
      }
      const graph = this.graph;
      let edges = this.graph.save().edges;
      if (edges.length === 0) {
        edges = this.topoData.edges;
      }

      const handleParrallelEdge = new EdgeTool(edges);
      const edgesCollect = handleParrallelEdge.getParrallelEdge();
      handleParrallelEdge.setEdgeToParalle();

      Object.keys(edgesCollect).forEach((item) => {
        if (edgesCollect[item].length > 1) {
          edgesCollect[item] = edgesCollect[item].map((edge) => {
            // if (edge.isAggregate) {
            //   return edge;
            // }
            edge.type = "topo-quadratic";
            edge.shape = "topo-quadratic";
            edge.config = {
              ...edge.config,
              disableLineShape: true,
            };
            return edge;
          });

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
    timerMouseEnter(evt) {
      if (this.hoverTimer) {
        clearInterval(this.hoverTimer);
      }

      this.hoverTimer = setTimeout(() => {
        this.isHover = true;
        this.getTipInfo(evt);
      }, 500);
    },

    timerMouseLeave(evt) {
      this.isHover = false;
      clearInterval(this.hoverTimer);
      this.hoverTimer = null;
    },

    initTopoEvent() {
      const graph = this.graph;
      let keyDown = null;

      graph.on("mousedown", (evt) => {
        this.mousedown(evt);
      });

      graph.on("mouseup", (evt) => {
        this.mouseup(evt);
      });

      graph.on("canvas:drop", (evt) => {
        this.canvasDrop(evt);
      });

      graph.on("canvas:dragstart", (evt) => {
        this.canvasDragstart(evt);
      });

      graph.on("canvas:dragend", (evt) => {
        this.isDraging = false;
        // this.graph.get('canvas').set('localRefresh', true)
        // if (!keyDown) {
        // !没有按键按下时才会响应
        // this.$refs.topoTool.showSaveTip = true;
        // }
      });

      // graph.on("keydown", (evt) => {
      //   keyDown = evt.key;
      // });

      // graph.on("keyup", (evt) => {
      //   keyDown = null;
      // });

      graph.on("canvas:mousemove", (evt) => {
        this.canvasMousemove(evt);
      });

      graph.on("canvas:click", (evt) => {
        this.canvasClick(evt);
      });

      graph.on("node:mouseenter", (evt) => {
        this.nodeMouseenter(evt);
      });

      const tooltipDom = document.getElementsByClassName(
        "g6-component-tooltip"
      )[0];
      graph.on("node:mousemove", (evt) => {
        this.amendTooltipPos();
      });

      graph.on("node:mouseleave", (evt) => {
        this.timerMouseLeave();

        const { item } = evt;
        if (tooltipDom) {
          // !快速滑动时，动画的延迟会让前后数据重叠，所以，直接干掉数据节点,调试tooltip数据时，建议注释下行代码
          this.mouseLeaveForTip(tooltipDom);
        }
      });

      graph.on("node:dragstart", (evt) => {
        this.nodeDragstart(evt);
      });

      graph.on("node:drag", (evt) => {
        const { item } = evt;
        this.graph.getNodes().forEach((item) => {
          // 悬浮图层丢下去
          const model = item.getModel();
          if (isFloatImgById(model.id)) {
            item.toBack();
          }
        });
      });

      graph.on("node:dragend", (evt) => {
        this.nodeDragend(evt);
      });

      graph.on("node:click", (evt) => {
        this.nodeClick(evt);
      });

      graph.on("node:dblclick", (evt) => {
        this.nodeDblclick(evt);
      });

      graph.on("edge:click", (evt) => {
        this.edgeClick(evt);
      });

      graph.on("edge:dblclick", (evt) => {
        this.edgeDblclick(evt);
      });

      graph.on("edge:mouseenter", (evt) => {
        this.timerMouseEnter(evt);
      });

      graph.on("edge:mouseleave", (evt) => {
        this.timerMouseLeave();

        const { item } = evt;
        // !快速滑动时，动画的延迟会让前后数据重叠，所以，直接干掉数据节点,调试tooltip数据时，建议注释下行代码
        if (tooltipDom) {
          this.mouseLeaveForTip(tooltipDom);
        }
        // item.update({
        //   anchorPos: null
        // })
        this.graph.getCombos()?.map((item) => {
          const model = item.getModel();
          if (!model.collapsed) {
            item.toBack();
          }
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

          setTimeout(() => {
            //NMS2-1885 组收缩后鹰眼效果不同步
            this.graph.emit("canvas:click", evt);
          }, 100);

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
              const sourceNodeModel = this.graph
                .findById(model.source)
                .getModel();
              const targetNodeModel = this.graph
                .findById(model.target)
                .getModel();

              let isSoftwareLink = this.__isMeta(sourceNodeModel.resourceClass, 'database');
              let deviceOff = false;
              if (
                !isSoftwareLink &&
                (sourceNodeModel.workingState?.toUpperCase() === "OFFLINE" ||
                  targetNodeModel.workingState?.toUpperCase() === "OFFLINE") &&
                alarmCount === 0
              ) {
                deviceOff = true;
              }
              model.attrs = {
                deviceOff,
                maxLevel,
                alarmCount,
                collapsedEdges: true,
              };
            }
          } else {
            this.sortLayerOrder();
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
        this.updateCurrentHull();
      });

      graph.on("combo:mousemove", (evt) => {});

      // graph.on("combo:mouseleave", (evt) => {
      // })

      // 右键事件的统一入口 src\app\monitor\topology\mainTopo\mixins\contextmenu\index.js@onContextmenu
      graph.on("contextmenu", (evt) => {
        if (this.mode !== "widget") {
          this.onContextmenu(evt);
        }
      });

      graph.on("aftercreateedge", (evt) => {
        // 处理层级
        if (evt) {
          evt.edge.toBack();
        }
        // 调用了该方法以后，会将所有同起终点的 edge.type 描述为 "quadratic" 属性
        this.aftercreateedge(evt);

        // 数据已经更新，刷新视图
        this.graph.getEdges().map((item) => {
          item.update({});
        });
      });

      graph.on("viewportchange", (evt) => {
        this.viewportchange(evt);
      });

      // 全局动画完成后触发
      graph.on("afteranimate", (evt) => {
        this.graph.fitView(20, false, true);
        this.changeLoading(false);
      });

      // graph.on('afterupdateitem', debounce((e) => {
      // }, 500));

      graph.on("wheelzoom", (evt) => {
        // this.$refs.topoTool.showSaveTip = true;
        if (tooltipDom) {
          this.mouseLeaveForTip(tooltipDom);
        }

        this.debounceUtil.call(this.zoomHandler);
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
          // 所谓：功能越多，代码越多; 代码越多，bug越多; bug越多，功能越少。故：功能越多，功能越少
          // 下面这就是如此。就这样吧，增熵解万物
          // NMS2-9965 组中有两个设备，这两个设备与组外同一个设备有链路时，点收起组，点击保存，链路会画偏
          this.graph.getCombos()?.forEach(item => {
            const model = item.getModel();
            if (model.collapsed) {
              this.graph.expandCombo(item);
              this.graph.collapseCombo(item);
            }
          })
        }
        if (fn) {
          fn();
        }
        // this.graph.get('canvas').set('localRefresh', true)
        // this.graph.getCombos()?.forEach((item) => {
        //   item.toBack();
        // });

        // this.graph.getEdges()?.forEach((item) => {
        //   item.toFront();
        // });

        this.graph.getNodes()?.forEach((item) => {
          const model = item.getModel();
          if (isFloatImgById(model.id)) {
            item.toBack();
            item.show();
          } else if(!isVirtualNode(model)) {
            item.toFront();
          }
        });

      }, 500);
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
    zoomHandler() {
      // 刷新节点
      this.refreshNodeOnZoom();
    },
  },
};
