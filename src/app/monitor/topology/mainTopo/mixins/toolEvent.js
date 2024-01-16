import { getAlignType, executeAnimation, isFloatImgById, Grid } from "../../g6Assets/utils";

export default {

  data() {
    return { lastSearchItem: null };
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
      const renderData = this.graph.save();
      if (!this.graph) {
        return;
      }

      if (!["addEdge"].includes(type)) {
        //immature
        // this.graph.setMode("editNode");
      }

      switch (type) {
        case "preview":
          topoToolVue.isEdit = false;
          topoToolVue.showAddList = false;
          this.$refs["rightAttrBox"].toggleVisible(false);
          this.graph.setMode("default");
          if (this.unSaveChange) {
            this.$confirm('是否保存对当前拓扑图所做的更改？', '提示', {
              confirmButtonText: '保存',
              cancelButtonText: '不保存',
              type: 'info'
            }).then(() => {
              this.save();
            }).catch(res => {
              this.changeCurrentTopo(this.currentTopoId);
            })
            this.unSaveChange = false;
          }

          this.graph.changeData();
          Grid.hide();
          this.graph.getCombos().forEach(item => {
            item.update({});
          })
          this.renderBackgroundImg();
          this.sortLayerOrder();
          break;
        case "edit":
          topoToolVue.isEdit = true;
          this.graph.setMode("editNode");

          this.graph.changeData();
          Grid.show();
          this.graph.getCombos().forEach(item => {
            item.update({});
          })
          this.renderBackgroundImg();
          this.sortLayerOrder();
          break;
        case "save":
          this.save();
          break;
        case "find":
          topoToolVue.discovery.visible = true;
          break;

        // case "addNode":
        //   topoToolVue.showAddList = !topoToolVue.showAddList;
        //   // this.$emit("emitToolsClick", "addNode");
        //   break;
        case "addPhyNode":
          this.$refs['addPhyNode'].visible = true;
          break;
        case "addEdge":
          this.addEdge(topoToolVue.activeType === "addEdge");
          break;
        case "delete":
          this.$confirm("是否删除所选节点或链路？", "提示").then(res => {
            this.delete();
          }).catch(res => {
            console.log(res)
          })
          break;

        case "zoomOut":
          this.graph.zoom(1.1);
          break;
        case "zoomIn":
          this.graph.zoom(0.9);
          break;
        case "restore":
          this.graph.zoomTo(1);
          this.graph.fitCenter();
          break;
        case "fullscreen":
          document.getElementById("mountNode").requestFullscreen();
          break;
        case "adjust":
          this.graph.fitView(50);
          break;
        case "eagleEye":
          const domEagleEye =
            document.getElementsByClassName("topo-tools-minimap")[0];
          if (!domEagleEye) {
            return;
          }

          if (topoToolVue.toolConfig.eagleEye) {
            domEagleEye.style.display = "none";
            topoToolVue.toolConfig.eagleEye = false;
          } else {
            domEagleEye.style.display = "block";
            topoToolVue.toolConfig.eagleEye = true;
          }
          break;

        case "snapshot":
          const appDom = document.getElementsByClassName("app-main")[0];
          const bgColor = window.getComputedStyle(appDom).backgroundColor;
          const finalBgcolor = this.config?.backgroundSet?.color || bgColor;
          const currentZoom = this.graph.getZoom();
          this.graph.zoomTo(1);
          this.graph.downloadFullImage(this.graphTitle, "image/png", {
            backgroundColor: finalBgcolor,
            padding: [15, 15, 15, 15],
          });
          this.graph.zoomTo(currentZoom);

          break;

        case "layoutType":
          let layoutConfig = {
            "concentric": {
              type: "concentric",
              nodeSize: 100,             // 可选
              preventOverlap: true,     // 可选，必须配合 nodeSize
              strictRadial: false,       // 可选
              workerEnabled: false
            },
            "radial": {
              type: "radial",
              nodeSize: 600,
              preventOverlap: true,     // 可选，必须配合 nodeSize
              strictRadial: false,       // 可选
              workerEnabled: false
            },
            "circular": {
              type: 'circular',
              radius: this.topoData.nodes.length * 10 + 100,
            },
            "dagre": {
              type: 'dagre',
              nodesep: 100,
              ranksep: 2000,
              controlPoints: true
            },
            "grid": {
              type: 'grid',
              begin: [0, 0],
              nodeSize: 150,
              preventOverlap: true,
              preventOverlapPadding: 600
            },
            "force": {
              type: 'force',
              linkDistance: 150,
              nodeStrength: 100,
              edgeStrength: 1,
              preventOverlap: true,
              nodeSize: 600,
            },
            "force2": {
              type: 'force2',
              linkDistance: 150,
              nodeStrength: 100,
              edgeStrength: 1,
              preventOverlap: true,
              nodeSize: 600,
              animate: true,
              gravity: 100
            },
            "forceAtlas2": {
              type: 'forceAtlas2',
            },
            "gForce": {
              type: 'forceAtlas2',
            },
            "mds": {
              type: 'mds',
            },
            "mds": {
              type: 'mds',
              linkDistance: 200
            },
            "fruchterman": {
              type: 'fruchterman',
              gravity: 1,
              speed: 10,
              gpuEnabled: true
            },
          };
          this.$message.info("布局中...");
          // console.log("🚀 ~ emitToolsClick ~ topoToolVue.layoutType:", topoToolVue.layoutType)
          if (!layoutConfig[topoToolVue.layoutType]) {
            layoutConfig = { type: topoToolVue.layoutType };
            this.graph.updateLayout(layoutConfig);
          } else {
            this.graph.updateLayout(layoutConfig[topoToolVue.layoutType]);
          }
          setTimeout(() => {
            this.$message.success("布局完成！");
            this.graph.fitView(20);
          }, 1000);
          // immature
          // this.graph.setMode('editNode');
          break;
        case "alignType":
          const nodes = this.graph.findAllByState('node', 'selected');
          if (nodes.length < 2) {
            this.$message.warning('请选中至少两个节点');
            return;
          }
          const updateNodes = getAlignType(topoToolVue.alignType, nodes);

          updateNodes.map(item => {
            this.graph.updateItem(item.node, item.model);
          });
          this.$nextTick(() => {
            // http://192.168.7.24:8585/browse/NMS2-1390?filter=10306
            this.graph.changeData()
          });
          break;
        case "labelColor":
          this.changeLabelColor(topoToolVue.toolConfig.labelColor);
          break;
        case "bgSet":
          this.$refs["backgroundSetDialog"].dialogVisible = true;
          break;
        case "syncSet":
          // this.$refs["syncSetDialog"].visible = true;
          break;
        case "sync":
          this.$refs["syncDialog"].visible = true;
          break;
        case "nodeStyleNormal":
          this.graph.getNodes().forEach(item => {
            item.update({ type: 'topo-node' });
          })
          this.rePaint();
          this.config.nodeStyle = "normal";
          break;
        case "nodeStyleCard":
          this.graph.getNodes().forEach(item => {
            const { id } = item.getModel();
            if (!isFloatImgById(id)) {
              item.update({ type: 'topo-node-card' });
            }
          })
          this.rePaint();
          this.config.nodeStyle = "card";
          break;
        case "nodeLabel":
          this.graph.getNodes()?.forEach(item => {
            const model = item.getModel();
            item.update({
              showLabel: this.config.nodeLabelType.length > 0,
              config: {
                ...model.config,
                nodeLabelType: this.config.nodeLabelType
              }
            })
          });
          this.graph.changeData(renderData);
          break;
        case "edgeLabel":
          this.graph.getEdges()?.forEach(item => {
            const model = item.getModel();
            item.update({
              showLabel: this.config.linkLabelType.length > 0,
              config: {
                ...model.config,
                linkLabelType: this.config.linkLabelType
              }
            })
          });
          this.graph.changeData(renderData);
          break;
        case "search":
          if (this.lastSearchItem) {
            this.lastSearchItem.setState("selected", false);
          }

          let items = this.graph.findAll('node', (node) => {
            const textShapes = node.getContainer().getChildren().filter(item => {
              if (item.get('name')) {
                return item.get('name').includes('text-shape');
              }
              return false;
            })
            let result = false;

            textShapes.forEach((text) => {
              const target = text.attr("text");
              if (target.toString().includes(topoToolVue.searchLabel)) {
                result = true;
              }
            });
            // return node.get('model').label === topoToolVue.searchLabel && node.getModel().showLabel;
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

          items = items.concat(tempEdges);

          if (items.length === 0) {
            this.$message.error("没有找到");
            return;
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
            executeAnimation(items[0], this.graph);
          }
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
    }
  },
};
