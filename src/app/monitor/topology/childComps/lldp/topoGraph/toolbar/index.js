import G6 from "@antv/g6";
import { exportDeviceLink } from "@/api/topology";
import {
  alignOptions,
  layoutOptions,
  layoutWithoutSub,
  nodeLabelOptions,
} from "@/app/monitor/topology/constant";
import {
  executeAnimation,
  getAlignType,
  getSpecialNodes,
  shouldLayoutNodes,
} from "@/app/monitor/topology/g6Assets/utils";

const SPECIAL = "~special~";
export default {
  name: "TopoToolbar",
  props: {
    parentVm: {
      type: Object,
      default: null,
    },
  },
  watch: {},

  computed: {
    lldpGraph() {
      // 确保topoCanvasRef存在且getLldpGraph方法可用
      return this.parentVm.$refs.topoCanvas?.getLldpGraph || null;
    },
  },
  inject: {
    topologyId: { default: "" },
  },
  data() {
    return {
      alignOptions,
      layoutOptions,
      toolConfig: {
        eagleEye: false,
        alignType: "",
        layoutType: "force", // 默认布局类型
        showPort: true,
      },
      helpVisible: false,
      topoToolLoading: false, // 添加缺失的loading状态
      layoutDoing: false, // 添加缺失的布局中状态
      timer: null, // 添加缺失的定时器
      unSaveChange: false, // 添加缺失的未保存状态
      searchLabel: "",
      searchResult: [],
    };
  },
  methods: {
    clickToolItem(keyword) {
      // 确保lldpGraph存在且有效
      if (!this.lldpGraph) {
        console.warn("TopoToolbar: lldpGraph is not valid", this.lldpGraph);
        return;
      }

      switch (keyword) {
        case "exportLldpData":
          this.$emit("export");
          this.topoToolLoading = true;
          exportDeviceLink({
            nodes: this.lldpGraph
              .save()
              .nodes.filter((item) => !item.resourceId),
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
          const domEagleEye = document.getElementsByClassName(
            "lldp-topo-tools-minimap"
          )[0];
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

        case "showport":
          this.toolConfig.showPort = !this.toolConfig.showPort;
          this.switchPort(this.toolConfig.showPort);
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

          const selectedNodes = this.lldpGraph.findAllByState(
            "node",
            "selected"
          );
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
              this.lldpGraph.updateLayout(
                layoutConfig[this.toolConfig.layoutType]
              );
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
              combos: renderDataAfterRemove.combos.filter(
                (item) => !item.config.isLock
              ),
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
          let items = this.lldpGraph.findAll("node", (node) => {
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

          const tempEdges = this.lldpGraph.findAll("edge", (edge) => {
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

          const tempComboxs = this.lldpGraph.getCombos().filter((item) => {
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
          this.lldpGraph.getNodes()?.map((item) => {
            item.setState("selected", false);
            item.update({});
          });

          this.lldpGraph.getEdges()?.map((item) => {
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
            executeAnimation(items[0], this.lldpGraph);
          }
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
    switchPort(showPort) {
      this.lldpGraph.getEdges().forEach((item) => {
        const itemModel = item.getModel();
        if (showPort) {
          itemModel.config.linkLabelType.push("port");
        } else {
          itemModel.config.linkLabelType = itemModel.config.linkLabelType.filter(
            (type) => type !== "port"
          );
        }
        item.update(itemModel);
      });
    },
    querySearch(queryString, cb) {
      const groupResult = this.searchResult.map((item) => item.options);
      let result = groupResult.flat();
      if (this.searchLabel != null && this.searchLabel !== "") {
        // 定义category的优先级顺序
        const categoryOrder = {
          manageIP: 1,
          labelName: 2,
          resourceName: 3,
          MACaddress: 4,
          // 其他category默认为5
        };
        result = result
          .filter((item) => item.label.includes(this.searchLabel))
          .sort((a, b) => {
            // 获取category的优先级
            const aPriority = categoryOrder[a.category] || 5;
            const bPriority = categoryOrder[b.category] || 5;

            // 先按category优先级排序
            if (aPriority !== bPriority) {
              return aPriority - bPriority;
            }

            // 同 category 内按 label 排序
            return a.label.localeCompare(b.label);
          });
      }
      // 回调参数的数组为空，Autocomplete的下拉框就不展示了。为了显示ip定位按钮，得填充一项，渲染时隐藏就行了
      if (
        (!result || result.length === 0) &&
        (this.searchLabelIsIp || this.searchLabelIsMac)
      ) {
        result.push({
          catogory: "hidden",
        });
        cb(result);
        this.searchOnlyIpOrMacBtn = true;
      } else {
        cb(result);
        this.$nextTick().then(() => {
          result && result.length > 0 && this.renderGroupTitle(result);
        });
        this.searchOnlyIpOrMacBtn = false;
      }
    },
    getTopoSearchResult() {
      // !此方法有重置联想结果的功能。所以，当搜索条件改变时，可以调用此方法来实现重置搜索联想的效果
      const { nodes, edges, combos } = this.lldpGraph.save();

      let nodesOptions = [
        { label: "图元名称", name: "labelName", options: [] },
        { label: "资源名称", name: "resourceName", options: [] },
        { label: "管理IP", name: "manageIP", options: [] },
        { label: "MAC地址", name: "MACaddress", options: [] },
      ];

      nodes.map((item) => {
        const { config } = item;
        if (item.config.isVirtualNode) {
          // 示意
          if (item.config.customLabel && item.showLabel) {
            nodesOptions[0].options.push({
              category: nodesOptions[0].name,
              label: item.config.customLabel,
              value: this.specialId("vrno", item.id),
            });
          }
        } else {
          let label = "";
          // 物理
          if (config.resourceInfo) {
            for (let i = 0; i < nodeLabelOptions.length; i++) {
              let index = 0;
              const whichLabel = nodeLabelOptions[i].value;
              const { ip, mac } = config.resourceInfo;
              switch (whichLabel) {
                case nodeLabelOptions[0].value:
                  index = 0;
                  label = config.customLabel || item.label;
                  break;
                case nodeLabelOptions[1].value:
                  index = 1;
                  label = config.resourceInfo.label;
                  break;
                case nodeLabelOptions[2].value:
                  index = 2;
                  label = ip;
                  break;
                case nodeLabelOptions[3].value:
                  index = 3;
                  label = mac;
                  break;
              }
              if (label) {
                nodesOptions[index].options.push({
                  category: nodesOptions[index].name,
                  resourceInfo: config.resourceInfo,
                  label,
                  value: this.specialId(
                    nodeLabelOptions[index].value.substring(0, 4),
                    item.id
                  ),
                });
              }
            }
          }
        }
      });

      this.searchResult = [
        ...nodesOptions,
      ];
    },
    autocompleteSelect(e) {
      this.handleSelect(e);
    },
    handleSelect(e) {
      let val = "";
      let nodeId = null;
      if (!e) {
        return;
      }
      if (!e.value) {
        this.clickToolItem("search");
        return;
      }
      this.searchLabel = e.label;
      val = e.value.replace(SPECIAL, "");
      nodeId = val.substring(4);
      let item = this.lldpGraph.find("node", (node) => {
        return node.get("model").id === nodeId && node.getModel().showLabel;
      });

      if (!item) {
        item = this.lldpGraph.find("edge", (edge) => {
          return edge.get("model").label === this.searchLabel;
        });
      }

      if (!item) {
        item = this.lldpGraph.findById(nodeId);
      }

      if (!item) {
        this.$message.error("没有找到");
        return;
      }

      const nodes = this.lldpGraph.getNodes();
      if (nodes.length > 0) {
        nodes.forEach((item) => {
          item.setState("selected", false);
        });
      }

      const edges = this.lldpGraph.getEdges();
      if (edges.length > 0) {
        edges.forEach((item) => {
          item.setState("selected", false);
        });
      }

      const combos = this.lldpGraph.getCombos();
      if (combos.length > 0) {
        combos.forEach((item) => {
          item.setState("selected", false);
        });
      }

      item.setState("selected", true);
      executeAnimation(item, this.lldpGraph);
    },
    searchFocus() {
      this.getTopoSearchResult();
    },
    autocompleteSearch() {
      this.clickToolItem("search");
    },
    onEnterInput(e) {
      if (e.keyCode === 13) {
        // enter
        this.handleSelect(e);
      }
    },
    specialId(prefix, id) {
      return prefix + id + SPECIAL;
    },
    getOptionClass(type) {
      // src\app\monitor\topology\constant.js
      // 示意图元特殊处理
      if (type.includes("vrno")) {
        return nodeLabelOptions[0].value;
      }

      const result = nodeLabelOptions.filter((item) => {
        let prefixType = item.value.substring(0, 4);
        if (type.includes(prefixType)) {
          return true;
        }
      });

      if (result.length === 0) {
        return;
      }
      return result[0].value;
    },
    renderGroupTitle(result) {

      if (!result || result.length === 0) {
        return;
      }
      const topoSuggestionDom = document.getElementsByClassName(
        "topo-search-lldp-suggestion "
      )[0];
      if (topoSuggestionDom) {
        const cates = new Set(result.map((res) => res.category));
        const ul = topoSuggestionDom.getElementsByClassName(
          "el-autocomplete-suggestion__list"
        )[0];
        const lis = ul.querySelectorAll("li");
        if (lis && lis.length > 0) {
          lis.forEach((li) => {
            nodeLabelOptions.forEach((item) => {
              li.classList.remove(`type-${item.value}`);
            });
          });
        }

        cates.forEach((cate) => {

          const span = ul.querySelector("li > span." + cate);
          console.log("🔮 span", span);

          if (span) {
            const parentNode = span.parentNode;
            parentNode.classList.add(`type-${cate}`);
          }
        });
      }
    },
  },
};
