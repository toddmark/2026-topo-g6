import G6 from "@antv/g6";
import { getAlignType, executeAnimation, isFloatImgById, Grid, formatEdgeLabel } from "../../g6Assets/utils";
import { mode } from "crypto-js";
import { nodeLabelOptions, linkLabelOptions } from "../../constant";
import { exportPosition, importPosition } from "@/api/topology";

export default {

  data() {
    return { lastSearchItem: null, layoutCount: 0, };
  },

  mounted() { },

  methods: {

    /**
     *
     * @param {*} this 拓扑图 mainTopo Vue 实例
     * @param {*} topoToolVue 工具栏 Vue 实例
     * @param {*} type 按钮类型
     * @returns
     */
    emitToolsClick(topoToolVue, type, value) {
      const renderData = this.graph?.save() || {};
      console.log("🚀 ~ emitToolsClick ~ renderData:", renderData)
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
            this.$message.warning("正在保存，请稍后")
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
          }

          const saveData = this.graph.save();
          if (this.unSaveChange) {
            this.$hiteConfirm('是否保存对当前拓扑图所做的更改？', '提示', {
              confirmButtonText: '保存',
              cancelButtonText: '不保存',
              type: 'info'
            }).then(() => {
              this.save();
              this.graph.changeData(saveData);
              fullCall();
            }).catch(res => {
              this.changeCurrentTopo({ id: this.currentTopoId });
              fullCall();
            })
            this.unSaveChange = false;
          } else {
            this.config = this.lastSaveConfig
            this.graph.changeData(saveData);
            fullCall();
          }
          this.updateCurrentHull()
          break;

        case "edit":
          topoToolVue.isEdit = true;
          this.graph.setMode("editNode");
          Grid.show();
          this.graph.changeData(this.graph.save());
          this.graph.getCombos().forEach(item => {
            item.update({});
          })
          this.renderBackgroundImg();
          this.sortLayerOrder();
          this.updateCurrentHull()
          break;

        case "save":
          this.save();
          break;

        case "find":
          topoToolVue.discovery.visible = true;
          break;

        case "alarmRePlay":
          this.$toPage({ name: "topologyAlarmReplay", params: { id: this.currentTopoId } });
          break;

        // case "addNode":
        //   topoToolVue.showAddList = !topoToolVue.showAddList;
        //   // this.$emit("emitToolsClick", "addNode");
        //   break;

        case "addResource":
          this.$refs['addResource'].visible = true;
          this.addResource = value;
          break;

        case "addPhyNode":
          this.$refs['addPhyNode'].visible = true;
          break;

        case "addEdge":
          this.addEdge(topoToolVue.activeType === "addEdge");
          break;

        case "delete":
          this.delete();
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
          const { x: outX, y: outY } = this.graph.getGraphCenterPoint()
          this.graph.zoom(1.1, { x: outX, y: outY });
          // this.graph.fitCenter();
          break;
        case "zoomIn":
          const { x: inX, y: inY } = this.graph.getGraphCenterPoint()
          this.graph.zoom(0.9, { x: inX, y: inY });
          break;
        case "restore":
          this.graph.zoomTo(1);
          this.graph.fitCenter();
          break;
        case "fullscreen":
          document.getElementById("mountNode").requestFullscreen();
          break;
        case "adjust":
          // this.graph.fitView(0);
          this.graph.fitView([20, 20, 20, 20]);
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

            const isFixed =
              this.$$hiteConfig.topo.config.topoAlarm.fixed;
            if (!isFixed) {
              const width = topoToolVue.$el.getBoundingClientRect().width
              this.$nextTick(() => {
                this.$refs.topoAlarm.$el.style.width = width + "px";
              })
            }
          }
          break;

        case "topoAlarmConfig":
          this.$refs["topoAlarmConfig"].dialogVisible = true;
          break;

        case "snapshot":
          const appDom = document.getElementsByClassName("app-main")[0];
          const bgColor = window.getComputedStyle(appDom).backgroundColor;
          let finalBgcolor = bgColor;
          const { backgroundSet } = this.config;
          if (backgroundSet?.color && backgroundSet.usePureColor) {
            finalBgcolor = backgroundSet?.color;
          } else {
            finalBgcolor = bgColor;
          }
          const currentZoom = this.graph.getZoom();
          this.changeLoading(true, "拓扑图导出中...");
          this.graph.zoomTo(1);

          setTimeout(() => {
            let title = this.graphTitle.split('__')[0] + '__' + new Date().toLocaleString();
            this.graph.downloadFullImage(title, "image/png", {
              backgroundColor: finalBgcolor,
              padding: [15, 15, 15, 15],
            });
            this.graph.zoomTo(currentZoom);
            this.changeLoading(false);
          }, 1000)

          break;

        case "layoutType":
          let layoutConfig = {
            // label: "同心圆",
            "concentric": {
              type: "concentric",
              nodeSize: 100,             // 可选
              sortBy: 'x',
              preventOverlap: true,     // 可选，必须配合 nodeSize
              strictRadial: false,       // 可选
              workerEnabled: true
            },
            // label: "辐射",
            "radial": {
              type: "radial",
              nodeSize: 600,
              preventOverlap: true,     // 可选，必须配合 nodeSize
              strictRadial: false,       // 可选
              workerEnabled: true
            },
            // label: "环形",
            "circular": {
              type: 'circular',
              radius: this.topoData.nodes.length * 10 + 100,
            },
            // label: "树形",
            "dagre": {
              type: 'dagre',
              rankdir: 'TB'
              // type: 'circular',
              // startRadius: 100, // 可选
              // endRadius: 1000, // 可选
              // divisions: 50, // 可选
              // ordering: 'degree', // 可选
              // angleRatio: 100, // 可选
            },
            // label: "网格",
            "grid": {
              // center: [0, 0],
              type: 'grid',
              begin: [0, 0],
              nodeSize: 150,
              preventOverlap: true,
              preventOverlapPadding: 600
            },
            // label: "弹力",
            "force": {
              type: 'force',
              linkDistance: 150,
              nodeStrength: 100,
              edgeStrength: 1,
              preventOverlap: true,
              nodeSize: 600,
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
            // "forceAtlas2": {
            //   type: 'forceAtlas2',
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
          //
          if (renderData.nodes.length > 200) {
            this.changeLoading(true, "拓扑布局中...")
          }
          this.$refs.topoTool.showSaveTip = true;
          this.unSaveChange = true;
          // console.log("🚀 ~ emitToolsClick ~ renderData:", renderData)

          const selectedNodes = this.graph.findAllByState('node', 'selected');
          if (selectedNodes.length > 1 && !['dagre'].includes(topoToolVue.layoutType)) {
            const layoutItem = layoutConfig[topoToolVue.layoutType];
            if (topoToolVue.layoutType === 'grid') {
              this.layoutCount++;
              layoutConfig[topoToolVue.layoutType].begin = [100 * this.layoutCount, 100 * this.layoutCount];
            }

            const subgraphLayout = new G6.Layout[layoutItem.type](layoutItem);

            subgraphLayout.init({
              nodes: selectedNodes.filter(item => !item.getModel().config.isLock).map(item => item.getModel()),
              // edges: selectedEdges,
            });


            // 执行布局
            subgraphLayout.execute();

            // 图实例根据数据更新节点位置
            this.graph.positionsAnimate();

            return;
          }


          if (['dagre', 'force'].includes(topoToolVue.layoutType)) {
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
            }, 200)
          } else {
            this.graph.destroyLayout();
            const subgraphLayout = new G6.Layout[layoutConfig[topoToolVue.layoutType].type](layoutConfig[topoToolVue.layoutType]);
            const lockedCombos = renderData.combos.filter(item => item.config.isLock).map(item => item.id);

            const renderDataNodes = renderData.nodes.filter(item =>
              !item.config.isLock &&
              (item.comboId ? !lockedCombos.includes(item.comboId) : true)
            );

            subgraphLayout.init({
              nodes: renderDataNodes,
              combos: renderData.combos.filter(item => !item.config.isLock),
              // edges: renderData.edges,
            });

            // 执行布局
            subgraphLayout.execute();

            // 图实例根据数据更新节点位置
            this.graph.positionsAnimate();
          }

          // 动画执行完差不多1s左右，就这样吧，累了
          setTimeout(() => {
            this.updateCurrentHull()
          }, 1000)

          break;

        case "alignType":
          const nodes = this.graph.findAllByState('node', 'selected');
          if (nodes.length < 2) {
            this.$message.warning('请选中至少两个节点');
            return;
          }
          const updateNodes = getAlignType(topoToolVue.alignType, nodes);
          this.$refs.topoTool.showSaveTip = true;
          this.unSaveChange = true;
          updateNodes.map(item => {
            const model = item.node.getModel();
            const { isLock } = model.config;
            // 没有锁定才更新
            if (!isLock) {
              this.graph.updateItem(item.node, item.model);
            }
          });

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
          this.$refs["backgroundSetDialog"].dialogVisible = true;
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
          this.graph.getNodes().forEach(item => {
            item.update({ type: 'topo-node' });
          })
          // this.rePaint();
          this.config.nodeStyle = "normal";
          this.graph.changeData(renderData);
          this.sortLayerOrder();
          break;

        case "nodeStyleCard":
          this.graph.getNodes().forEach(item => {
            const model = item.getModel();
            model.config.fontSize = model.width * 12 / 50;
            item.update({ ...model, type: 'topo-node-card' });
          })
          // this.rePaint();
          this.config.nodeStyle = "card";
          this.graph.changeData(renderData);
          this.sortLayerOrder();
          break;

        case "nodeLabel":
          this.graph.getNodes()?.forEach(item => {
            const model = item.getModel();
            const { config } = model;
            let showLabel = true;
            if (config.isVirtualNode) {
              showLabel = this.config.nodeLabelType.includes(nodeLabelOptions[0].value);
            } else {
              showLabel = this.config.nodeLabelType.length > 0;
            }
            item.update({
              showLabel,
              config: {
                ...model.config,
                nodeLabelType: this.config.nodeLabelType
              }
            })
          });
          this.graph.changeData(renderData);
          topoToolVue.getTopoSearchResult();
          break;

        case "edgeLabel":
          this.graph.getEdges()?.forEach(item => {
            const model = item.getModel();
            const { config, labelCfg } = model;
            if (!config) {
              return;
            }


            const newConfig = {
              ...model.config,
              linkLabelType: this.config.linkLabelType
            }

            let resultLabel = formatEdgeLabel({
              ...model, config: newConfig
            });

            let showLabel = false;
            if (config.isVirtualEdge) {
              if (this.config?.linkLabelType?.includes(linkLabelOptions[0].value)) {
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
                refY: this.config.linkLabelType.length * 7
              },
              label: resultLabel,
              config: newConfig
            })

          });
          this.graph.changeData(renderData);
          break;

        case "search":
          // !onselect 在这里 src\app\monitor\topology\childComps\TopoTool.vue changeSearchLabel
          // !这里是 onchange
          if (topoToolVue.searchLabel == null || topoToolVue.searchLabel === '') {
            break
          }
          if (this.lastSearchItem && !this.lastSearchItem.destroyed) {
            this.lastSearchItem.setState("selected", false);
          }
          // 先判断是否能完整匹配终端定位节点，如果匹配了，则只选中终端和它的关联设备
          let terminalLinkNode = this.graph.find('node', node => {
            const model = node.getModel();
            if (model.type === 'topo-node-terminal') {
              if (model.label === topoToolVue.searchLabel) {
                return true
              } else {
                return false
              }
            }
          })
          if (terminalLinkNode) {
            const model = terminalLinkNode.getModel()
            const linkResourceId = model.config.linkResourceId
            const linkNode = this.graph.find('node', node => {
              return node.getModel().resourceId === parseInt(linkResourceId);
            })
            this.graph.getNodes()?.map(item => {
              item.setState("selected", false);
            });

            this.graph.getEdges()?.map(item => {
              item.setState("selected", false);
            });
            terminalLinkNode.setState("selected", true);
            linkNode && linkNode.setState("selected", true);
            const node = linkNode || terminalLinkNode
            executeAnimation(node, this.graph);
            break
          }
          let items = this.graph.findAll('node', (node) => {
            const model = node.getModel();
            if (model.type === 'topo-node-terminal') {
              return
            }
            const { config } = model;
            let customLabel = ""
            let resourceLabel = ""
            let ip = ""
            let mac = ""

            if (!config.isVirtualNode) {
              customLabel = config.customLabel || '';
              resourceLabel = config.resourceInfo && config.resourceInfo.label || model.label || "";
              ip = config.resourceInfo && config.resourceInfo.ip || model.ip || "";
              mac = config.resourceInfo && config.resourceInfo.mac || model.mac || "";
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
            console.log('labels',labels);
            if (labels.some(item => item.includes(topoToolVue.searchLabel))) {
              result = true;
            }

            return result;
          });

          const tempEdges = this.graph.findAll('edge', (edge) => {
            const textShapes = edge.getContainer().getChildren().filter(item => item.get('name').includes('text-shape'))
            let result = false;

            textShapes.forEach((text) => {
              const target = text.attr("text");
              if (target.toString().includes(topoToolVue.searchLabel)) {
                result = true;
              }
            });
            return result;
          })

          const tempComboxs = this.graph.getCombos().filter((item) => {
            const model = item.getModel();
            return model.label === topoToolVue.searchLabel || topoToolVue.searchLabel === '';
          })

          // items = items.concat(tempEdges, tempComboxs);
          if (items.length === 0) {
            this.$message.error("没有找到");
            break;
          };
          this.graph.getNodes()?.map(item => {
            item.setState("selected", false);
            item.update({});
          });

          this.graph.getEdges()?.map(item => {
            item.setState("selected", false);
          });


          if (items.length >= 1) {
            items.forEach(item => {

              item.setState("selected", true);
              // this.$nextTick(() => {
              //   item.update({})
              // })
            })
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
          if (this.$refs.topoTool.showSaveTip) {
            this.$hiteConfirm('导出前有未保存的位置变化，是否保存?', '提示', {
              confirmButtonText: '保存',
              cancelButtonText: '不保存',
              type: 'info'
            }).then(() => {
              this.save(() => {
                exportPosition(this.currentTopoId);
              });
            })
          } else {
            exportPosition(this.currentTopoId);
          }
          break;

        case "importPosition":
          this.$refs.importPosition.openDialog();
          break;
        case "gotoLastSaveData":
          this.updatePosition({ id: this.currentTopoId });
          this.$refs.topoTool.showSaveTip = false;
          break;

        default:
          break;
      }
    },

    rePaint() {
      this.graph.changeData();
      setTimeout(() => {
        this.graph.getNodes()?.forEach(item => {
          item.toFront();
        })
      }, 1000)
    },

    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = '总价';
          return;
        }
        const values = data.map(item => Number(item[column.property]));
        if (!values.every(value => isNaN(value))) {
          sums[index] = values.reduce((prev, curr) => {
            const value = Number(curr);
            if (!isNaN(value)) {
              return prev + curr;
            } else {
              return prev;
            }
          }, 0);
          sums[index] += ' 元';
        } else {
          sums[index] = 'N/A';
        }
      });

      return sums;
    }
  },
};
