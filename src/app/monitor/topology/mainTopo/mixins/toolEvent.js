import G6 from "@antv/g6";
import { getAlignType, executeAnimation, isFloatImgById, Grid, formatEdgeLabel, floatImageTool, TopoAlarmTool, getSpecialNodes, shouldLayoutNodes } from "../../g6Assets/utils";
import { mode } from "crypto-js";
import { nodeLabelOptions, linkLabelOptions, floatBg, layoutWithoutSub } from "../../constant";
import { exportPosition, getTopology, importPosition } from "@/api/topology";
import CollapseEdge from "../../g6Class/edgeClass/collapseEdge.c.js";

export default {
  data() {
    return {
      lastSearchItem: null,
      layoutCount: 0,
      collapseEdges: null,
      searchLoading: false,
    };
  },

  mounted() {},

  watch: {
    graph(val) {
      this.initCollapseEdges();
    },
  },

  methods: {
    /**
     * 初始化折叠边功能
     */
    initCollapseEdges() {
      const graph = this.graph;
      let edges = this.graph.save().edges;
      this.collapseEdges = new CollapseEdge(edges);
      // if (this.config.edgeCollapse) {
      //   this.collapseEdges.collapseMultiEdge({ graph });
      // }
    },

    /**
     *
     * @param {*} this 拓扑图 mainTopo Vue 实例
     * @param {*} topoToolVue 工具栏 Vue 实例
     * @param {*} type 按钮类型
     * @returns
     */
    emitToolsClick(topoToolVue, type, value) {
      // 事件代理在 src\app\monitor\topology\childComps\TopoTool\index.js
      const renderData = this.graph?.save() || {};
      const floatNodes = this.graph
        .getNodes()
        .filter((item) => isFloatImgById(item.getModel().id));
      if (!this.graph) {
        return;
      }
      this.$refs["rightAttrBox"].toggleVisible(false);

      if (!["addEdge"].includes(type)) {
        if (topoToolVue.isEdit) {
          this.graph.setMode("editNode");
        } else {
          this.graph.setMode("default");
        }
      }

      switch (type) {
        case "preview":
          if (this.isSaving) {
            this.$message.warning("正在保存，请稍后");
            return;
          }
          topoToolVue.isEdit = false;
          topoToolVue.showAddList = false;
          this.$refs["rightAttrBox"].toggleVisible(false);
          this.graph.setMode("default");

          const fullCall = () => {
            Grid.hide();
            this.renderBackgroundImg();
            this.sortLayerOrder();
            this.deleteElementIds = [];
            this.deleteLineIds = [];
          };

          const saveData = this.graph.save();
          if (this.unSaveChange) {
            this.$hiteConfirm("是否保存对当前拓扑图所做的更改？", "提示", {
              confirmButtonText: "保存",
              cancelButtonText: "不保存",
              type: "info",
            })
              .then(() => {
                this.save();
                this.graph.changeData(saveData);
                fullCall();
              })
              .catch((res) => {
                this.changeCurrentTopo({ id: this.currentTopoId });
                fullCall();
              });
            this.unSaveChange = false;
          } else {
            this.config = this.lastSaveConfig;
            this.graph.changeData(saveData);
            this.graph.getNodes().forEach((node) => {
              node.update({});
            });
            fullCall();
          }
          this.updateCurrentHull()
          floatImageTool(this.graph).disableInteract();
          if (this.config.edgeCollapse) {
            this.collapseEdges.collapseMultiEdge({ graph: this.graph });
          }
          break;

        case "edit":
          topoToolVue.isEdit = true;
          this.graph.setMode("editNode");
          Grid.show();
          // this.graph.changeData(this.graph.save());
          this.graph.getNodes().forEach((node) => {
            node.update({});
          });
          this.graph.getEdges().forEach((edge) => {
            edge.update({});
          });
          this.graph.getCombos().forEach((item) => {
            item.update({});
          });
          this.renderBackgroundImg();
          this.sortLayerOrder();
          this.updateCurrentHull();
          floatImageTool(this.graph).enableInteract();

          if (this.config.edgeCollapse) {
            // 只改变collapse状态，不改变其他属性
            this.collapseEdges.unCollapseMultiEdge({ graph: this.graph });
          }
          break;

        case "save":
          this.save();
          break;

        case "find":
          // 兼容拓扑图多选的不同展示
          if (topoToolVue.discovery.hideMap) {
            delete topoToolVue.discovery.hideMap
          }
          // end 兼容拓扑图多选的不同展示
          topoToolVue.discovery.visible = true;
          break;

        case "alarmRePlay":
          this.$toPage({
            name: "topologyAlarmReplay",
            params: { id: this.currentTopoId },
          });
          break;

        // case "addNode":
        //   topoToolVue.showAddList = !topoToolVue.showAddList;
        //   // this.$emit("emitToolsClick", "addNode");
        //   break;

        case "addResource":
          this.$refs["addResource"].visible = true;
          this.addResource = value;
          break;

        case "addPhyNode":
          this.$refs["addPhyNode"].showVisible(value);
          break;

        case "addEdge":
          this.addEdge(topoToolVue.activeType === "addEdge");
          // 接着去 src\app\monitor\topology\mainTopo\mixins\topoEvent.js:aftercreateedge
          break;

        case "delete":
          this.delete(value);
          break;

        case "cleanDelete":
          this.cleanDelete();
          break;

        case "globalConfig":
          this.globalConfig();
          break;

        case "lldpView":
          this.lldpView();
          break;

        case "zoomOut":
          const { x: outX, y: outY } = this.graph.getGraphCenterPoint();
          this.graph.zoom(1.1, { x: outX, y: outY });
          // this.graph.fitCenter();
          break;
        case "zoomIn":
          const { x: inX, y: inY } = this.graph.getGraphCenterPoint();
          this.graph.zoom(0.9, { x: inX, y: inY });
          break;
        case "restore":
          // 实际大小
          this.graph.zoomTo(1);
          this.graph.fitCenter();
          break;
        case "fullscreen":
          const mountedDom = document.getElementById(this.mountNodeId);
          mountedDom.requestFullscreen();
          setTimeout(() => {
            const body = document.body;
            this.graph.changeSize(body.clientWidth, body.clientHeight);
          }, 100);
          break;
        case "adjust":
          // this.graph.fitView(0);
          // 自适应
          // NMS2-6940 点击全屏后再点击自适应，会有部分图元放到了默认画布之外
          this.adjust();
          break;
        case "eagleEye":
          const domEagleEye =
            document.getElementsByClassName("topo-tools-minimap")[0];
          if (!domEagleEye) {
            return;
          }

          if (topoToolVue.toolConfig.eagleEye) {
            domEagleEye.style.display = "none";
          } else {
            domEagleEye.style.display = "block";
          }
          topoToolVue.toolConfig.eagleEye = !topoToolVue.toolConfig.eagleEye;
          break;

        case "topoAlarm":
          topoToolVue.toolConfig.topoAlarm = !topoToolVue.toolConfig.topoAlarm;
          if (topoToolVue.toolConfig.topoAlarm) {
            // 2025.12.3 后删
            // const isFixed = this.$$hiteConfig.topo.config.topoAlarm.fixed;
            // if (!isFixed) {
            //   const width = topoToolVue.$el.getBoundingClientRect().width;
            //   this.$nextTick(() => {
            //     this.$refs.topoAlarm.$el.style.width = width + "px";
            //   });
            // }
            TopoAlarmTool.show({ self: this });
          } else {
            TopoAlarmTool.hide({ self: this });
          }
          break;

        case "topoAlarmConfig":
          this.$refs["topoAlarmConfig"].dialogVisible = true;
          break;

        case "snapshot":
          const canvas = this.graph.get('canvas');
          const canvasBox = canvas.getCanvasBBox();
          const currentZoom = this.graph.getZoom();


          if (canvasBox.width/currentZoom > 19000 || canvasBox.height/currentZoom > 19000) {
            this.$errorTip("图片过大无法导出,请缩减图元距离和大小");
            return;
          }

          const appDom = document.getElementsByClassName("app-main")[0];
          const bgColor = window.getComputedStyle(appDom).backgroundColor;
          let finalBgcolor = bgColor;
          const { backgroundSet } = this.config;
          if (backgroundSet?.color && backgroundSet.usePureColor) {
            finalBgcolor = backgroundSet?.color;
          } else {
            finalBgcolor = bgColor;
          }
          this.changeLoading(true, "拓扑图导出中...");
          this.graph.zoomTo(0.9);


          setTimeout(() => {
            let title = this.graphTitle.split("__")[0] + "__" + new Date().toLocaleString();
            this.graph.downloadFullImage(title, "image/png", {
              backgroundColor: finalBgcolor,
              padding: [15, 15, 15, 15],
            });
            this.graph.zoomTo(currentZoom);
            this.changeLoading(false);
          }, 1000);

          break;

        case "layoutType":
          let layoutConfig = {
            // 力导向
            force: {
              type: "forceAtlas2",
              preventOverlap: true,
              kr: 500,
              kg: 1,
            },
            // label: "同心圆",
            concentric: {
              type: "concentric",
              nodeSize: 100, // 可选
              sortBy: "x",
              preventOverlap: true, // 可选，必须配合 nodeSize
              strictRadial: false, // 可选
              workerEnabled: true,
            },
            // label: "辐射",
            radial: {
              type: "radial",
              nodeSize: 50,
              nodeSpacing: 100,
              unitRadius: 300,
              linkDistance: 300,
              preventOverlap: true, // 可选，必须配合 nodeSize
              strictRadial: false, // 可选
              workerEnabled: true,
            },
            // label: "环形",
            circular: {
              type: "circular",
              radius: renderData.nodes.length * 10 + 100,
            },
            // label: "树形",
            dagre: {
              type: "dagre",
              rankdir: "TB",
              // type: 'circular',
              // startRadius: 100, // 可选
              // endRadius: 1000, // 可选
              // divisions: 50, // 可选
              // ordering: 'degree', // 可选
              // angleRatio: 100, // 可选
            },
            // label: "网格",
            grid: {
              // center: [0, 0],
              type: "grid",
              begin: [0, 0],
              nodeSize: 300,
              preventOverlap: true,
              preventOverlapPadding: 600,
            },
            // label: "弹力",
            // force: {
            //   type: "force",
            //   linkDistance: 150,
            //   nodeStrength: 100,
            //   edgeStrength: 1,
            //   preventOverlap: true,
            //   nodeSize: 600,
            // },
            "tree-layout": {
              type: "tree-layout",
            },
            // "force2": {
            //   type: 'force2',
            //   linkDistance: 150,
            //   nodeStrength: 100,
            //   edgeStrength: 1,
            //   preventOverlap: true,
            //   nodeSize: 600,
            //   animate: true,
            //   gravity: 100
            // },
            // forceAtlas2: {
            //   type: "forceAtlas2",
            // },
            // "gForce": {
            //   type: 'forceAtlas2',
            // },
            // "mds": {
            //   type: 'mds',
            // },
            // "mds": {
            //   type: 'mds',
            //   linkDistance: 200
            // },
            // "fruchterman": {
            //   type: 'fruchterman',
            //   gravity: 1,
            //   speed: 10,
            //   gpuEnabled: true
            // },
          };


          if (topoToolVue.layoutDoing) {
            return;
          } else {
            topoToolVue.layoutDoing = true;
            this.timer = setTimeout(() => {
              topoToolVue.layoutDoing = false;
            }, 1000);
          }

          if (renderData.nodes.length > 200) {
            this.changeLoading(true, "拓扑布局中...");
          }
          this.$refs.topoTool.showSaveTip = true;
          this.unSaveChange = true;
          // console.log("🚀 ~ emitToolsClick ~ renderData:", renderData)

          const selectedNodes = this.graph.findAllByState("node", "selected");
          if (
            selectedNodes.length > 1 &&
            !layoutWithoutSub.includes(topoToolVue.layoutType)
          ) {
            const layoutItem = layoutConfig[topoToolVue.layoutType];
            const subgraphLayout = new G6.Layout[layoutItem.type](layoutItem);

            subgraphLayout.init({
              nodes: selectedNodes
                .filter((item) => !item.getModel().config.isLock)
                .map((item) => item.getModel()),
              // edges: selectedEdges,
            });

            // 执行布局
            subgraphLayout.execute();

            // 图实例根据数据更新节点位置
            this.graph.positionsAnimate();
            return;
          }

          const specialNodes = getSpecialNodes(this.graph);
          specialNodes.LockedNodesTool.remove();
          specialNodes.FloatBgNodesTool.remove();
          const renderDataAfterRemove = this.graph.save();

          if (layoutWithoutSub.includes(topoToolVue.layoutType)) {

            // !布局树形特殊处理 http://192.168.7.24:8585/browse/NMS2-2017

            if (!layoutConfig[topoToolVue.layoutType]) {
              layoutConfig = { type: topoToolVue.layoutType };
              this.graph.updateLayout(layoutConfig);
            } else {
              this.graph.updateLayout(layoutConfig[topoToolVue.layoutType]);
            }

            this.graph.fitView(20);
            setTimeout(() => {
              this.graph.positionsAnimate();
            }, 0);
          } else {
            const subgraphLayout = new G6.Layout[
              layoutConfig[topoToolVue.layoutType].type
            ](layoutConfig[topoToolVue.layoutType]);

            const renderDataNodes = shouldLayoutNodes({
              nodes: renderDataAfterRemove.nodes,
              combos: renderDataAfterRemove.combos,
            });

            subgraphLayout.init({
              nodes: renderDataNodes,
              combos: renderDataAfterRemove.combos.filter((item) => !item.config.isLock),
              // edges: renderData.edges,
            });

            // 执行布局
            subgraphLayout.execute();

            // 图实例根据数据更新节点位置
            this.graph.positionsAnimate();

            this.adjust();
          }

          // 这里应该优化为布局结束后回调 additem, 应该有afterlayout 之类的方法
          setTimeout(() => {
            specialNodes.LockedNodesTool.add();
            specialNodes.FloatBgNodesTool.add();
          }, 2000);

          break;

        case "alignType":
          const nodes = this.graph.findAllByState("node", "selected");
          if (nodes.length < 2) {
            this.$message.warning("请选中至少两个节点");
            return;
          }
          const updateNodes = getAlignType(topoToolVue.alignType, nodes);
          this.$refs.topoTool.showSaveTip = true;
          this.unSaveChange = true;
          updateNodes.map((item) => {
            const model = item.node.getModel();
            const { isLock } = model.config;
            // 没有锁定才更新
            if (!isLock) {
              this.graph.updateItem(item.node, item.model);
            }
          });

          // 更新 combo 的位置
          this.graph.updateCombos();

          // this.$nextTick(() => {
          //   // http://192.168.7.24:8585/browse/NMS2-1390?filter=10306
          //   const saveData = this.graph.save();
          //   this.graph.changeData(saveData);
          //   this.sortLayerOrder();
          //   nodes.forEach(item => {
          //     this.graph.setItemState(item, "selected", true);
          //   })
          // });
          this.updateCurrentHull();
          break;

        case "labelColor":
          this.changeLabelColor(topoToolVue.toolConfig.labelColor);
          break;

        case "bgSet":
          // 打开背景设置弹窗
          this.openBgSetDialog();
          break;

        case "sizeSet":
          this.$refs["sizeSetDialog"].visible = true;
          break;

        case "syncDialog":
          this.$refs["syncDialog"].visible = true;
          break;

        case "syncSet":
          // topoToolVue.$refs["syncSetDialog"].expandChange();
          break;

        case "sync":
          break;

        case "nodeStyleNormal":
          this.graph.getNodes().forEach((item) => {
            item.update({ type: "topo-node" });
          });
          // this.rePaint();
          this.config.nodeStyle = "normal";
          this.graph.changeData(renderData);
          this.sortLayerOrder();
          break;

        case "nodeStyleCard":
          this.graph.getNodes().forEach((item) => {
            const model = item.getModel();
            model.config.fontSize = (model.width * 12) / 50;
            item.update({ ...model, type: "topo-node-card" });
          });
          // this.rePaint();
          this.config.nodeStyle = "card";
          this.graph.changeData(renderData);
          this.sortLayerOrder();
          break;

        case "nodeLabel":
          this.graph.getNodes()?.forEach((item) => {
            const model = item.getModel();
            const { config } = model;
            let showLabel = true;
            if (config.isVirtualNode) {
              showLabel = this.config.nodeLabelType.includes(
                nodeLabelOptions[0].value
              );
            } else {
              showLabel = this.config.nodeLabelType.length > 0;
            }
            item.update({
              showLabel,
              config: {
                ...model.config,
                nodeLabelType: this.config.nodeLabelType,
              },
            });
          });
          this.graph.changeData(renderData);
          topoToolVue.getTopoSearchResult();
          break;

        case "edgeLabel":
          this.graph.getEdges()?.forEach((item) => {
            const model = item.getModel();
            const { config, labelCfg } = model;
            if (!config) {
              return;
            }

            const newConfig = {
              ...model.config,
              linkLabelType: this.config.linkLabelType,
            };

            let resultLabel = formatEdgeLabel({
              ...model,
              config: newConfig,
            });

            let showLabel = false;
            if (config.isVirtualEdge) {
              if (
                this.config?.linkLabelType?.includes(linkLabelOptions[0].value)
              ) {
                showLabel = true;
              } else {
                showLabel = false;
              }
            } else {
              showLabel = this.config.linkLabelType.length > 0;
            }

            item.update({
              showLabel,
              labelCfg: {
                ...labelCfg,
                refY: this.config.linkLabelType.length * 7,
              },
              label: resultLabel,
              config: newConfig,
            });
          });
          this.graph.changeData(renderData);
          break;

        case "search":
          if (this.searchLoading) {
            return;
          }
          this.searchLoading = true;
          setTimeout(() => {
            this.searchLoading = false;
          }, 1500);

          // !onselect 在这里 src\app\monitor\topology\childComps\TopoTool.vue changeSearchLabel
          // !这里是 onchange
          if (
            topoToolVue.searchLabel == null ||
            topoToolVue.searchLabel === ""
          ) {
            break;
          }
          if (this.lastSearchItem && !this.lastSearchItem.destroyed) {
            this.lastSearchItem.setState("selected", false);
          }
          // 先判断是否能完整匹配终端定位节点，如果匹配了，则只选中终端和它的关联设备
          let terminalLinkNode = this.graph.find("node", (node) => {
            const model = node.getModel();
            if (model.type === "topo-node-terminal") {
              if (model.label === topoToolVue.searchLabel) {
                return true;
              } else {
                return false;
              }
            }
          });
          if (terminalLinkNode) {
            const model = terminalLinkNode.getModel();
            const linkResourceId = model.config.linkResourceId;
            const linkNode = this.graph.find("node", (node) => {
              return node.getModel().resourceId === parseInt(linkResourceId);
            });
            this.graph.getNodes()?.map((item) => {
              item.setState("selected", false);
            });

            this.graph.getEdges()?.map((item) => {
              item.setState("selected", false);
            });
            terminalLinkNode.setState("selected", true);
            linkNode && linkNode.setState("selected", true);
            const node = linkNode || terminalLinkNode;
            executeAnimation(node, this.graph);
            break;
          }
          let items = this.graph.findAll("node", (node) => {
            const model = node.getModel();
            if (model.type === "topo-node-terminal") {
              return;
            }
            const { config } = model;
            let customLabel = "";
            let resourceLabel = "";
            let ip = "";
            let mac = "";

            if (!config.isVirtualNode) {
              customLabel = config.customLabel || "";
              resourceLabel =
                (config.resourceInfo && config.resourceInfo.label) ||
                model.label ||
                "";
              ip =
                (config.resourceInfo && config.resourceInfo.ip) ||
                model.ip ||
                "";
              mac =
                (config.resourceInfo && config.resourceInfo.mac) ||
                model.mac ||
                "";
            } else {
              customLabel = config.customLabel || "";
              // resourceLabel = model.label;
              // ip = model.ip;
              // mac = model.mac;
            }
            // const { label: resourceInfoLabel, customLabel, metaClass, ip, mac } = config?.resourceInfo || {};
            let result = false;
            let labels = [];
            // NMS2-5101，要求不管是否显示IP，都能搜索IP
            labels.push(ip);
            // 2025.1.23 要求 mac 跟 ip一致，无论是否显示，均支持搜索
            labels.push(mac);
            // abc: 2025.2.18 要求 label, resourceLabel 跟 mac, ip 一致，无论是否显示，均支持搜索
            labels.push(resourceLabel);
            labels.push(customLabel);

            // 由上 abc 可知，下面的代码就没有用,了暂时注释
            // for (let i = 0; i < config.nodeLabelType.length; i++) {
            //   const whichLabel = config.nodeLabelType[i];
            //   switch (whichLabel) {
            //     case nodeLabelOptions[0].value:
            //       labels.push(customLabel);
            //       break;
            //     case nodeLabelOptions[1].value:
            //       // resourceName
            //       labels.push(resourceLabel);
            //       break;
            //     case nodeLabelOptions[2].value:
            //       // ip
            //       labels.push(ip || "");
            //       break;
            //     case nodeLabelOptions[3].value:
            //       // mac
            //       labels.push(mac);
            //       break;
            //   }
            // }
            // console.log('labels', labels);
            if (labels.some((item) => item.includes(topoToolVue.searchLabel))) {
              result = true;
            }

            return result;
          });

          const tempEdges = this.graph.findAll("edge", (edge) => {
            const textShapes = edge
              .getContainer()
              .getChildren()
              .filter((item) => item.get("name").includes("text-shape"));
            let result = false;

            textShapes.forEach((text) => {
              const target = text.attr("text");
              if (target?.toString().includes(topoToolVue.searchLabel)) {
                result = true;
              }
            });
            return result;
          });

          const tempComboxs = this.graph.getCombos().filter((item) => {
            const model = item.getModel();
            return (
              model.label === topoToolVue.searchLabel ||
              topoToolVue.searchLabel === ""
            );
          });

          // items = items.concat(tempEdges, tempComboxs);
          if (items.length === 0) {
            this.$message.error("没有找到");
            break;
          }
          this.graph.getNodes()?.map((item) => {
            item.setState("selected", false);
            item.update({});
          });

          this.graph.getEdges()?.map((item) => {
            item.setState("selected", false);
          });

          if (items.length >= 1) {
            items.forEach((item) => {
              item.setState("selected", true);
              // this.$nextTick(() => {
              //   item.update({})
              // })
            });
            this.lastSearchItem = items[0];
            // console.log("🚀 ~ emitToolsClick ~ items[0]:", items[0].getModel().id)
            executeAnimation(items[0], this.graph);
          }
          break;

        case "ip-location":
          this.ipLocation(topoToolVue.searchLabel);
          break;
        case "statistic":
          topoToolVue.showStatistic();
          break;

        case "exportPosition":
          const resourceNode = this.graph.getNodes();
          if (resourceNode.length === 0) {
            this.$error("无节点，导出失败");
            return;
          }
          if (
            this.$refs.topoTool.handlePermission() &&
            this.$refs.topoTool.showSaveTip
          ) {
            this.$hiteConfirm("导出前有未保存的位置变化，是否保存?", "提示", {
              confirmButtonText: "保存",
              cancelButtonText: "不保存",
              type: "info",
            }).then(() => {
              this.save(() => {
                exportPosition(this.currentTopoId);
              });
            }).catch(() => {
                exportPosition(this.currentTopoId);
            });
          } else {
            exportPosition(this.currentTopoId);
          }
          break;

        case "importPosition":
          this.$refs.importPosition.openDialog();
          break;

        case "gotoLastSaveData":
          this.refreshTopo({notMove: true});
          this.$refs.topoTool.showSaveTip = false;
          break;

        case "edgeCollapse":
          topoToolVue.toolConfig.edgeCollapse =
            !topoToolVue.toolConfig.edgeCollapse;
          this.$refs.topoTool.showSaveTip = true;
          if (topoToolVue.toolConfig.edgeCollapse) {
            this.collapseEdges.collapseMultiEdge({ graph: this.graph });
          } else {
            this.collapseEdges.unCollapseMultiEdge({ graph: this.graph });
          }
          break;

        default:
          break;
      }
    },

    adjust() {
      this.graph.changeSize(
        this.currentGraphSize.width,
        this.currentGraphSize.height
      );
      this.graph.fitView([20, 20, 20, 20]);
    },

    rePaint() {
      this.graph.changeData();
      setTimeout(() => {
        this.graph.getNodes()?.forEach((item) => {
          item.toFront();
        });
      }, 1000);
    },

    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = "总价";
          return;
        }
        const values = data.map((item) => Number(item[column.property]));
        if (!values.every((value) => isNaN(value))) {
          sums[index] = values.reduce((prev, curr) => {
            const value = Number(curr);
            if (!isNaN(value)) {
              return prev + curr;
            } else {
              return prev;
            }
          }, 0);
          sums[index] += " 元";
        } else {
          sums[index] = "N/A";
        }
      });

      return sums;
    },

    async delete(options) {
      // 查询所有选中的元素
      const nodes = this.graph.findAllByState("node", "selected");
      const edges = this.graph.findAllByState("edge", "selected");
      const combos = this.graph
        .getCombos()
        .filter((item) => item.hasState("selected"));

      let isDelete = false;
      let isValidate = true;
      let validateMsg = "";
      // console.log(
      //   "🚀 ~ delete ~ nodes.length + edges.length + combos.length:",
      //   nodes.length,
      //   edges.length,
      //   combos.length
      // );

      if (nodes.length + edges.length + combos.length === 0) {
        this.$message.error("请先选择元素");
        return;
      }

      if (
        nodes.length === 0 &&
        edges.length !== 0 &&
        edges.every((item) => item.getModel().config?.notSave)
      ) {
        this.$message.error("选择的元素不可删除");
        return;
      }

      if (!(options.sourceType && options.sourceType === "component")) {
        const result = await this.$hiteConfirm(
          "是否删除所选节点或链路？",
          "提示",
          {
            type: "info",
          }
        ).catch((res) => {
          if (options?.cancel && typeof options.cancel === "function") {
            options.cancel();
          }
        });

        if (result !== "confirm") {
          return;
        }
      }

      // !requirement changed!
      // nodes.forEach((item) => {
      //   const model = item.getModel();
      //   if (!model.config.isVirtualNode && isWholeNetTopo(this.config.name)) {
      //     isValidate = false;
      //     validateMsg = "全网拓扑图物理资源不可删除!";
      //   }
      // });

      // !requirement changed!
      // edges.forEach((item) => {
      //   const model = item.getModel();
      //   if (!model.config.isVirtualEdge && isWholeNetTopo(this.config.name)) {
      //     isValidate = false;
      //     validateMsg = "全网拓扑图物理资源不可删除!";
      //   }
      // });

      if (!isValidate) {
        this.$message.error(validateMsg);
        return;
      }

      const needToDelete = [];
      isDelete = true;
      nodes.forEach((item) => {
        const model = item.getModel();
        if (!model.id.includes(floatBg)) {
          const allNodeEdge = item.getEdges();
          allNodeEdge.map((item) => {
            const model = item.getModel();
            this.deleteLineIds.push(model.id);
          });

          if (!model.id.includes("temp")) {
            this.deleteElementIds.push(model.id);
          }
        } else {
          const restBg = this.config.backgroundSet.floatImg.filter(
            (item) => item.id !== model.id
          );
          this.config.backgroundSet.floatImg = restBg;
        }

        needToDelete.push(item);
      });

      edges.forEach((item) => {
        const model = item.getModel();
        if (!model.id.includes("temp")) {
          this.deleteLineIds.push(model.id);
        }
        // this.graph.removeItem(item);
      });

      // !先删除线，再删除点
      needToDelete.forEach((item) => {
        this.graph.removeItem(item);
      });

      // 所有线再移除一遍，防止出现NMS2-5168的问题
      this.deleteLineIds.forEach((lineId) => {
        this.graph.removeItem(lineId);
      });

      combos.forEach((item) => {
        const model = item.getModel();
        this.graph.expandCombo(item);
        this.graph.uncombo(item);
        if (!model.id.includes("temp")) {
          this.deleteElementIds.push(model.id);
        }
      });

      if (isDelete) {
        if (!options?.callback) {
          this.unSaveChange = true;
          this.$message.success("删除成功,请点击【保存】!");
        } else {
          options?.callback();
        }
        // this.aftercreateedge();
      }
    },

    batchDelete(val) {
      this.unSaveChange = true;
      val.forEach((item) => {
        const node = this.graph.findById(item);
        if (node) {
          const model = node.getModel();
          this.deleteElementIds.push(model.id);
          this.graph.removeItem(node);
        }
      });
    },

    cleanDelete() {
      this.deletedNodes = [];
      this.$refs["cleanDeleted"].dialogVisible = true;
      this.$refs["cleanDeleted"].checkAll = true;
      const deletedNodes = this.graph
        .getNodes()
        .filter((item) => item.getModel().config?.hasDeleted);
      deletedNodes.map((item) => {
        const model = item.getModel();
        this.deletedNodes.push({
          id: model.id,
          ip: model.ip,
          resourceClass: model.resourceClass,
        });
      });
      this.deletedNodes.sort((a, b) => {
        const num1 = Number(
          a.ip
            .split(".")
            .map((num) => `000${num}`.slice(-3))
            .join("")
        );
        const num2 = Number(
          b.ip
            .split(".")
            .map((num) => `000${num}`.slice(-3))
            .join("")
        );
        return num1 - num2;
      });
    },
    updatePosition(options) {
      getTopology(this.currentTopoId).then(({ data }) => {
        const positionMap = {};
        if (data.elements.length > 0) {
          data.elements.forEach((item) => {
            if (item.x && item.y) {
              positionMap[item.id] = { x: item.x, y: item.y };
            }
          });

          this.graph.getNodes().forEach((item) => {
            const model = item.getModel();
            if (positionMap[model.id]) {
              this.graph.updateItem(item, { ...positionMap[model.id] });
            }
          });

          this.graph.getCombos().forEach((item) => {
            const model = item.getModel();
            if (positionMap[model.id]) {
              this.graph.updateItem(item, { ...positionMap[model.id] });
            }
          });
        }
      });
    },

    addEdge(value) {
      if (value) {
        this.graph.emit("canvas:click", {});
        this.graph.setMode("editEdge");
      } else {
        this.graph.setMode("editNode");
      }
    },
  },
};
