import G6 from '@antv/g6';
import { exportDeviceLink } from "@/api/topology";
import { alignOptions, layoutOptions, layoutWithoutSub } from "@/app/monitor/topology/constant";
import { getAlignType, getSpecialNodes, shouldLayoutNodes } from "@/app/monitor/topology/g6Assets/utils";

export default {
  name: "TopoToolbar",
  props: {
    parentVm: {
      type: Object,
      default: null,
    }
  },
  watch: {},

  computed: {
    lldpGraph() {
      // 确保topoCanvasRef存在且getLldpGraph方法可用
      return this.parentVm.$refs.topoCanvas?.getLldpGraph || null;
    }
  },
  inject: {
    topologyId: { default: '' }
  },
  data() {
    return {
      alignOptions,
      layoutOptions,
      toolConfig: {
        eagleEye: false,
        alignType: "",
        layoutType: "force", // 默认布局类型
      },
      helpVisible: false,
      topoToolLoading: false, // 添加缺失的loading状态
      layoutDoing: false, // 添加缺失的布局中状态
      timer: null, // 添加缺失的定时器
      unSaveChange: false, // 添加缺失的未保存状态
    };
  },
  methods: {
    clickToolItem(keyword) {
      // 确保lldpGraph存在且有效
      if (!this.lldpGraph) {
        console.warn('TopoToolbar: lldpGraph is not valid', this.lldpGraph);
        return;
      }

      switch (keyword) {
        case "exportLldpData":
          this.$emit("export");
          this.topoToolLoading = true;
          exportDeviceLink({
            nodes: this.lldpGraph.save().nodes.filter(item => !item.resourceId)
          }).finally(() => {
            this.topoToolLoading = false;
          });
          break;

        case "zoomOut":
          const { x: outX, y: outY } = this.lldpGraph.getGraphCenterPoint();
          this.lldpGraph.zoom(1.1, { x: outX, y: outY });
          break;

        case "zoomIn":
          const { x: inX, y: inY } = this.lldpGraph.getGraphCenterPoint();
          this.lldpGraph.zoom(0.9, { x: inX, y: inY });
          break;

        case "adjust":
          this.adjust();
          break;

        case "restore":
          this.lldpGraph.zoomTo(1);
          this.lldpGraph.fitCenter();
          break;

        case "fullscreen":
          this.parentVm.$refs.topoCanvas.fullscreen();
          break;

        case "eagleEye":
          const domEagleEye =
            document.getElementsByClassName("lldp-topo-tools-minimap")[0];
          if (!domEagleEye) {
            return;
          }

          if (this.toolConfig.eagleEye) {
            domEagleEye.style.display = "none";
          } else {
            domEagleEye.style.display = "block";
          }
          this.toolConfig.eagleEye = !this.toolConfig.eagleEye;
          break;

        case "snapshot":
          let title = "LLDP邻居发现" + "__" + new Date().toLocaleString();
          const appDom = document.getElementsByClassName("app-main")[0];
          const bgColor = window.getComputedStyle(appDom).backgroundColor;
          this.lldpGraph.downloadFullImage(title, "image/png", {
            backgroundColor: bgColor,
            padding: [15, 15, 15, 15],
          });
          break;

        case "alignType":
          const nodes = this.lldpGraph.findAllByState("node", "selected");
          if (nodes.length < 2) {
            this.$message && this.$message.warning("请选中至少两个节点");
            return;
          }
          const updateNodes = getAlignType(this.toolConfig.alignType, nodes);
          updateNodes.forEach((item) => {
            const model = item.node.getModel();
            const { isLock } = model.config;
            // 没有锁定才更新
            if (!isLock) {
              this.lldpGraph.updateItem(item.node, item.model);
            }
          });
          break;

        case "layoutType":
          const renderData = this.lldpGraph.save();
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
            "tree-layout": {
              type: "tree-layout",
            },
          };


          // if (topoToolVue.layoutDoing) {
          //   return;
          // } else {
          //   topoToolVue.layoutDoing = true;
          //   this.timer = setTimeout(() => {
          //     topoToolVue.layoutDoing = false;
          //   }, 1000);
          // }

          if (renderData.nodes.length > 200) {
            this.changeLoading(true, "拓扑布局中...");
          }

          const selectedNodes = this.lldpGraph.findAllByState("node", "selected");
          if (
            selectedNodes.length > 1 &&
            !layoutWithoutSub.includes(this.toolConfig.layoutType)
          ) {
            const layoutItem = layoutConfig[this.toolConfig.layoutType];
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
            this.lldpGraph.positionsAnimate();
            return;
          }

          const specialNodes = getSpecialNodes(this.lldpGraph);
          specialNodes.LockedNodesTool.remove();
          specialNodes.FloatBgNodesTool.remove();
          const renderDataAfterRemove = this.lldpGraph.save();

          if (layoutWithoutSub.includes(this.toolConfig.layoutType)) {

            // !布局树形特殊处理 http://192.168.7.24:8585/browse/NMS2-2017

            if (!layoutConfig[this.toolConfig.layoutType]) {
              layoutConfig = { type: this.toolConfig.layoutType };
              this.lldpGraph.updateLayout(layoutConfig);
            } else {
              this.lldpGraph.updateLayout(layoutConfig[this.toolConfig.layoutType]);
            }

            this.lldpGraph.fitView(20);
            setTimeout(() => {
              this.lldpGraph.positionsAnimate();
            }, 0);
          } else {
            const subgraphLayout = new G6.Layout[
              layoutConfig[this.toolConfig.layoutType].type
            ](layoutConfig[this.toolConfig.layoutType]);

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
            this.lldpGraph.positionsAnimate();

            this.adjust();
          }

          // 这里应该优化为布局结束后回调 additem, 应该有afterlayout 之类的方法
          setTimeout(() => {
            specialNodes.LockedNodesTool.add();
            specialNodes.FloatBgNodesTool.add();
          }, 2000);

          break;

        default:
          break;
      }
    },
    changeAlignType(item) {
      this.toolConfig.alignType = item.value;
      this.clickToolItem("alignType");
    },
    changeLayoutType(item) {
      this.toolConfig.layoutType = item.value;
      this.clickToolItem("layoutType");
    },
    adjust() {
      this.lldpGraph.fitView([20, 20, 20, 20]);
    },
  },
};
