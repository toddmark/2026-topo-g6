import G6 from "@antv/g6";
import { getAlignType } from "@/app/components/lldpView/asserts/utils.js";

export default {
  mounted() { },

  methods: {

    /**
     *
     * @param {*} this 拓扑图 mainTopo Vue 实例
     * @param {*} lldpTopoToolVue 工具栏 Vue 实例
     * @param {*} type 按钮类型
     * @returns
     */
    lldpToolsClick(lldpTopoToolVue, type, value) {
      const renderData = this.graph?.save() || {};
      if (!this.graph) {
        return;
      }

      switch (type) {

        case "find":
          const ips = []
          // if(this.lldpTopoData && Object.keys(this.lldpTopoData).length > 0) {
          //   for(let key of Object.keys(this.lldpTopoData)) {
          //     ips.push(...this.lldpTopoData[key].nodes.filter(node => node.ip != null && node.ip !== '').map(node => node.ip))
          //   }
          // }
          // if(this.lldpTopoData.nodes && this.lldpTopoData.nodes.length > 0) {
          //   this.lldpTopoData.nodes.forEach(node => {
          //     if(node.ip != null && node.ip !== '') {
          //       ips.push(node.ip)
          //     }
          //   })
          // }
          const allNodes = this.graph.findAll('node', node => {
            const model = node.getModel();
            return model.ip != null && model.ip !== ''
          })
          let llIps = []
          if(allNodes && allNodes.length > 1) {
            allNodes.forEach(lnode => {
              const lModel = lnode.getModel()
              if(lModel.isLLDPNode) {
                llIps.push(lModel.ip)
                for(const topoNode of Object.values(lModel.topoNodeInfo)) {
                  llIps.push(topoNode.ip)
                }
              } else {
                const linkTopoNodeResourceId = lModel.resourceId
                const siblingNodes = this.lldpTopoData.nodes.filter(node => node.isLLDPNode && node.linkTopoNodeResourceId.includes(linkTopoNodeResourceId+""))
                const siblingIps = siblingNodes.filter(sibling => sibling.ip != null && sibling.ip !== '').map(sibling => sibling.ip)
                if(siblingIps && siblingIps.length > 0) {
                  llIps.push(lModel.ip)
                  llIps.push(...siblingIps)
                }
              }
            })
          }
          if(!llIps || llIps.length === 0) {
            return
          }
          llIps = [...new Set(llIps)]
          lldpTopoToolVue.discovery.plan.ipRanges = llIps
          lldpTopoToolVue.discoveryKey = this.randomName(12)
          lldpTopoToolVue.discovery.visible = true;
          break;

        case "exportLldpData":
          lldpTopoToolVue.exportLldpData();
          break;

        case "zoomOut":
          const {x: outX, y: outY} = this.graph.getGraphCenterPoint()
          this.graph.zoom(1.1, {x: outX, y: outY});
          break;
        case "zoomIn":
          const {x: inX, y: inY} = this.graph.getGraphCenterPoint()
          this.graph.zoom(0.9, {x: inX, y: inY});
          break;
        case "adjust":
          // this.graph.fitView(0);
          this.graph.fitView([20, 20, 20, 20]);
          break;
        case "restore":
          this.graph.zoomTo(1);
          this.graph.fitCenter();
          break;
        case "fullscreen":
          // document.getElementById("mountNode").requestFullscreen();
          this.$refs.mountNode.requestFullscreen();
          break;
        case "eagleEye":
          const domEagleEye =
            this.$refs.llpdTopoToolsMinimap;
          if (!domEagleEye) {
            return;
          }

          if (lldpTopoToolVue.toolConfig.eagleEye) {
            domEagleEye.style.display = "none";
          } else {
            domEagleEye.style.display = "block";
          }
          lldpTopoToolVue.toolConfig.eagleEye = !lldpTopoToolVue.toolConfig.eagleEye;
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
          this.topoToolLoading = true;
          this.graph.zoomTo(1);

          setTimeout(() => {
            let title = this.graphTitle.split('__')[0] + '__' + new Date().toLocaleString();
            this.graph.downloadFullImage(title, "image/png", {
              backgroundColor: finalBgcolor,
              padding: [15, 15, 15, 15],
            });
            this.graph.zoomTo(currentZoom);
            this.topoToolLoading = false;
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
          };
          //
          if (renderData.nodes.length > 200) {
            this.topoToolLoading = true;
          }
          // console.log("🚀 ~ emitToolsClick ~ renderData:", renderData)

          const selectedNodes = this.graph.findAllByState('node', 'selected');
          if (selectedNodes.length > 1 && !['dagre'].includes(lldpTopoToolVue.layoutType)) {
            const layoutItem = layoutConfig[lldpTopoToolVue.layoutType];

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


          if (['dagre', 'force'].includes(lldpTopoToolVue.layoutType)) {
            // !布局树形特殊处理 http://192.168.7.24:8585/browse/NMS2-2017
            if (!layoutConfig[lldpTopoToolVue.layoutType]) {
              layoutConfig = { type: lldpTopoToolVue.layoutType };
              this.graph.updateLayout(layoutConfig);
            } else {
              this.graph.updateLayout(layoutConfig[lldpTopoToolVue.layoutType]);
            }

            this.graph.fitView(20);
            setTimeout(() => {
              this.graph.positionsAnimate();
            }, 0)

          } else {
            const subgraphLayout = new G6.Layout[layoutConfig[lldpTopoToolVue.layoutType].type](layoutConfig[lldpTopoToolVue.layoutType]);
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
          // NMS2-8029 lldp视图修改布局方式后，缺少将视野覆盖所有图元的操作 这ldp的代码，再改下去不如重做
          setTimeout(() => {
            this.graph.fitView(20);
          }, 1000)
          break;

        case "alignType":
          const nodes = this.graph.findAllByState('node', 'selected');
          if (nodes.length < 2) {
            this.$message.warning('请选中至少两个节点');
            return;
          }
          const updateNodes = getAlignType(lldpTopoToolVue.alignType, nodes);

          updateNodes.map(item => {
            this.graph.updateItem(item.node, item.model);
          });
          break;
        default:
          break;
      }
    },
  },
};
