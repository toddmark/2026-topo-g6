import { groupBy } from "lodash";
import DiscoveryDialog from "@/app/discovery/quick/dialog.vue";
import TopoListLocation from "@/app/monitor/topology/childComps/TopoListLocation.vue";
import metaResource from "@/app/components/meta/resource/index.vue";
import ResultDialog from "@/app/components/discover/resultDialog/index.vue";
import ApStat from "./components/ApStat.vue";
import utils from "@/utils/utils.js";

import {
  alignOptions,
  layoutOptions,
  nodeLabelOptions,
  linkLabelOptions,
} from "../../constant.js";
import { executeAnimation, isWholeNetTopo } from "../../g6Assets/utils.js";
import { getByIpOrMac } from "@/api/topology";

const SPECIAL = "~special~";
export default {
  name: "TopoTool",
  props: {
    topoConfig: {},
    graph: {},
    currentTopoId: {},
    alarmLevel: {},
    loadTopo: false,
    isSubnet: false,
    isSaving: false,
    getLeftTree: Function,
  },
  data() {
    const alarmOptions = this.__getTopoAlarmLevel();
    let alarmOpsTemp = [];
    Object.keys(alarmOptions).forEach((item) => {
      const alarmObj = alarmOptions[item];
      alarmOpsTemp.push({
        color: alarmObj.color,
        class: alarmObj.name,
        text: alarmObj.label,
        level: Number(item),
      });
    });

    return {
      activeType: false,
      showAddList: false,
      dragElementType: "",
      isEdit: false,
      toolConfig: this.topoConfig,
      alignType: "",
      alignOptions,
      layoutOptions,
      layoutType: "",
      searchLabel: "",
      diffs: 0,
      alarmLevelOptions: alarmOpsTemp,
      alarmTypes: [
        {
          class: "bubble",
          text: "气泡",
          level: 0,
        },
        ...alarmOpsTemp,
      ],
      nodeLabelOptions,
      linkLabelOptions,
      alarmLevelRadio: 0,
      alarmLevelSlider: 1,
      discovery: {
        visible: false,
        plan: {
          label: "拓扑发现",
          ipRanges: [],
          metaClasses: [],
          method: "direct",
          meta: "all",
          mode: "",
          discoverLink: 1,
          topologyList: []
        },
      },
      nodeLabelType: [],
      linkLabelType: [],
      searchResult: [],
      lastSearchItem: null,
      showNodeStyle: true,
      addResource: null,
      showAlarmSliderTip: true,
      helpVisible: false,
      statisVisible: false,
      disabledDagreLayout: false,
      searchLabelIsIp: false,
      searchLabelIsMac: false,
      searchOnlyIpOrMacBtn: false,
      topoListLocationPage: [],
      locationData: null,
      showSaveTip: false,
      tableData: [],
      resultCfg: {
        visible: false,
        id: null,
      },
    };
  },

  components: {
    metaResource,
    DiscoveryDialog,
    ResultDialog,
    TopoListLocation,
    ApStat,
  },

  watch: {
    topoConfig(newVal) {
      this.toolConfig = newVal;
      this.searchLabel = "";
      if (newVal.nodeLabelType) {
        this.nodeLabelType = newVal.nodeLabelType;
      }
      if (newVal.linkLabelType) {
        this.linkLabelType = newVal.linkLabelType;
      }
      if (Number(newVal.alarmLevel) === 0) {
        this.alarmLevelRadio = 0;
        this.alarmLevelSlider = 1;
      } else {
        this.alarmLevelRadio = 1;
        this.alarmLevelSlider = newVal.alarmLevel;
      }
    },
    currentTopoId(newVal) {
      if(newVal) {
        this.discovery.plan.topologyList = [newVal];
      }
    }
  },

  computed: {
    hasDeletedNodes() {
      const deletedNodes = this.graph.getNodes().filter((item) => {
        const model = item.getModel();
        if (model) {
          if (model.config.hasDeleted) {
            return true;
          } else {
            return false;
          }
        }
      });
      return deletedNodes.length > 0;
    },
  },

  mounted() { },

  methods: {
    clickToolItem(type, value) {
      if (this.isSaving) {
        return;
      }
      this.activeType = this.activeType === type ? "" : type;
      this.$emit("emitToolsClick", this, ...arguments);
    },
    autocompleteSearch() {
      this.removeLinkIp();
      this.clickToolItem("search");
    },
    activeChangeColor(val) {
      this.toolConfig.labelColor = val;
      this.clickToolItem("labelColor");
    },
    changeLayoutType(item) {
      if (item.value === "dagre" && this.disabledDagreLayout) {
        return;
      }
      this.layoutType = item.value;
      this.clickToolItem("layoutType");
      this.disabledDagreLayout = false;
    },
    changeAlignType(item) {
      this.alignType = item.value;
      this.clickToolItem("alignType");
    },
    dragStartElement(type) {
      this.dragElementType = type;
    },
    dragEndElement() {
      this.dragElementType = "";
    },

    querySearch(queryString, cb) {
      // const suggestList = this.graph.getNodes().map((item) => {
      //   const model = item.getModel();
      //   return {
      //     label: model.label,
      //     id: model.id,
      //     type: item.getType(),
      //     item,
      //   };
      // });
      // const suggestListEdges = this.graph.getEdges().map((item) => {
      //   const model = item.getModel();
      //   return {
      //     label: model.label,
      //     id: model.id,
      //     type: item.getType(),
      //     item,
      //   };
      // });
      // const suggestListCombos = this.graph.getCombos().map((item) => {
      //   const model = item.getModel();
      //   return {
      //     label: model.label,
      //     id: model.id,
      //     type: item.getType(),
      //     item,
      //   };
      // });
      // suggestList.push(...suggestListEdges, ...suggestListCombos);
      // const results = queryString
      //   ? suggestList.filter(this.createFilter(queryString))
      //   : suggestList;
      // // 调用 callback 返回建议列表的数据
      const groupResult = this.searchResult.map((item) => item.options);
      let result = groupResult.flat();
      if (this.searchLabel != null && this.searchLabel !== "") {
        result = result.filter((item) => item.label.includes(this.searchLabel));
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

    renderGroupTitle(result) {
      if (!result || result.length === 0) {
        return;
      }
      const topoSuggestionDom = document.getElementsByClassName(
        "topo-search-suggestion "
      )[0];
      if (topoSuggestionDom) {
        const cates = new Set(result.map((res) => res.category));
        const ul = document.getElementsByClassName(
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
          if (span) {
            const parentNode = span.parentNode;
            parentNode.classList.add(`type-${cate}`);
          }
        });
      }
    },

    createFilter(queryString) {
      return (item) => {
        const textShapes = item.item
          .getContainer()
          .getChildren()
          .filter((item) => {
            if (item.get("name")) {
              return item.get("name").includes("text-shape");
            }
            return false;
          });

        let result = false;

        textShapes.forEach((text) => {
          const target = text.attr("text");
          if (target.toString().includes(queryString)) {
            result = true;
          }
        });

        return result;
      };
    },
    autocompleteSelect(e) {
      this.removeLinkIp();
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
      let item = this.graph.find("node", (node) => {
        return node.get("model").id === nodeId && node.getModel().showLabel;
      });

      if (!item) {
        item = this.graph.find("edge", (edge) => {
          return edge.get("model").label === this.searchLabel;
        });
      }

      if (!item) {
        item = this.graph.findById(nodeId);
      }

      if (!item) {
        this.$message.error("没有找到");
        return;
      }

      const nodes = this.graph.getNodes();
      if (nodes.length > 0) {
        nodes.forEach((item) => {
          item.setState("selected", false);
        });
      }

      const edges = this.graph.getEdges();
      if (edges.length > 0) {
        edges.forEach((item) => {
          item.setState("selected", false);
        });
      }

      const combos = this.graph.getCombos();
      if (combos.length > 0) {
        combos.forEach((item) => {
          item.setState("selected", false);
        });
      }

      item.setState("selected", true);
      executeAnimation(item, this.graph);
    },

    onEnterInput(e) {
      if (e.keyCode === 13) {
        // enter
        this.removeLinkIp();
        this.handleSelect(e);
      }
    },

    formatTooltip(val) {
      const filterVal = this.alarmTypes.find(
        (item) => item.level === Number(val)
      );

      return filterVal ? filterVal.text : "-";
    },

    alarmLevelChange(val) {
      const alarmLength = Object.keys(this.__getTopoAlarmLevel()).length;

      if (this.alarmLevelRadio === 0) {
        this.toolConfig.alarmLevel = 0;
      } else {
        this.toolConfig.alarmLevel = val;
      }
      if (val === 1) {
        this.alarmLevelSlider = 1;
      }
      if (val === alarmLength + 1) {
        this.toolConfig.alarmLevel = alarmLength;
        this.alarmLevelSlider = alarmLength;
        this.showAlarmSliderTip = false;
      } else {
        this.showAlarmSliderTip = true;
      }

      const rangeMasker = document.getElementsByClassName(
        "custom-slider-masker"
      )[0];
      const SilderLength = alarmLength || 5;
      const singleSpanWidth = (100 / (SilderLength - 1)).toFixed(2);
      if (rangeMasker) {
        const max =
          this.toolConfig.alarmLevel - 1 < SilderLength
            ? this.toolConfig.alarmLevel - 1
            : this.toolConfig.alarmLevel;
        rangeMasker.style.width = (val - 1) * singleSpanWidth + "%";
      }
    },

    rePaintSlider() {
      if (!this.$refs.alarmLevelSlider) {
        return;
      }
      const sliderContainer = this.$refs.alarmLevelSlider.$el;
      const sliderBar =
        sliderContainer.getElementsByClassName("el-slider__runway")[0];

      const isExist = sliderContainer.getElementsByClassName("custom-range")[0];
      const SilderLength = Object.keys(this.__getTopoAlarmLevel()).length || 5;
      const singleSpanWidth = (100 / (SilderLength - 1)).toFixed(2);

      if (!isExist) {
        const customRange = document.createElement("div");
        customRange.className = "custom-range";
        const fragment = document.createDocumentFragment();
        this.alarmTypes.forEach((item, index) => {
          if (index > 0) {
            const span = document.createElement("span");
            span.className = item.class;
            if (index === this.alarmTypes.length - 1) {
              span.className += " last";
            }
            span.style.background = item.color;
            span.style.width = `${singleSpanWidth}%`;
            fragment.appendChild(span);
          }
        });

        const rangeMasker = document.createElement("div");
        rangeMasker.className = "custom-slider-masker";
        var temp = (this.toolConfig.alarmLevel - 1) * singleSpanWidth + "%";
        rangeMasker.style.width = temp;

        fragment.appendChild(rangeMasker);

        customRange.appendChild(fragment);
        sliderBar.appendChild(customRange);
      }
    },

    closeDiscovery(id) {
      this.discovery.visible = false;
      if (id != null) {
        this.openResultDialog({ id });
      }
    },
    openResultDialog({ id }) {
      this.resultCfg.visible = true;
      this.resultCfg.id = id;
    },
    closeResultDialog() {
      this.resultCfg = {
        visible: false,
        id: null,
      };
    },

    changeNodeLabelType(val) {
      this.toolConfig.nodeLabelType = val;
      this.clickToolItem("nodeLabel");
    },

    changeLinkLabelType(val) {
      this.toolConfig.linkLabelType = val;
      this.clickToolItem("edgeLabel");
    },


    // 拓扑工具栏搜索索引数据
    getTopoSearchResult() {
      const { nodes, edges, combos } = this.graph.save();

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

      // let edgesOptions = [
      //   { label: "链路名称", options: [] },
      //   { label: "链路-资源名称", options: [] },
      //   { label: "端口", options: [] },
      // ];

      // edges.map((item) => {
      //   if (item.config.isVirtualEdge) {
      //     edgesOptions[0].options.push({
      //       label: item.label,
      //       value: this.specialId("vred", item.id),
      //     });
      //   } else {
      //     const { config } = item;
      //     const { fromPortName, toPortName } = config.resourceInfo;
      //     if (config.linkLabelType) {
      //       for (let i = 0; i < config.linkLabelType.length; i++) {
      //         let label = "";
      //         let index = 0;
      //         const whichLabel = config.linkLabelType[i];
      //         switch (whichLabel) {
      //           case linkLabelOptions[0].value:
      //             index = 0;
      //             label = config.labelName;
      //             break;
      //           case linkLabelOptions[1].value:
      //             index = 1;
      //             label = config.resourceInfo.label;
      //             break;
      //           case linkLabelOptions[2].value:
      //             index = 2;
      //             label = `[${fromPortName || "空"}]-[${toPortName || "空"}]`;
      //             break;
      //         }
      //         if (label) {
      //           edgesOptions[index].options.push({
      //             label,
      //             value: this.specialId(
      //               linkLabelOptions[i].value.substring(0, 4),
      //               item.id
      //             ),
      //           });
      //         }
      //       }
      //     }
      //   }
      // });

      // let combosOptions = [{ label: "分组名称", options: [] }];
      // combos.map((item) => {
      //   combosOptions[0].options.push({
      //     label: item.label,
      //     value: this.specialId("comb", item.id),
      //   });
      // });

      this.searchResult = [
        ...nodesOptions,
        // ...edgesOptions,
        // ...combosOptions
      ];
    },

    // changeSearchLabel(val, focus = true) {
    //   if (val === "") {
    //     return;
    //   }
    //   if (val.includes(SPECIAL)) {
    //     val = val.replace(SPECIAL, "");
    //     const trueId = val.substring(4);
    //     const target = this.graph.findById(trueId);
    //     if (this.lastSearchItem) {
    //       this.lastSearchItem.setState("selected", false);
    //     }
    //     if (target) {
    //       // 精确点击
    //       target.setState("selected", true);
    //       this.lastSearchItem = target;

    //       const model = target.getModel();
    //       const combo = this.graph.findById(model.parentId.toString());
    //       if (combo) {
    //         const comboModel = combo.getModel();
    //         if (comboModel.collapsed && model.parentId) {
    //           combo.update({
    //             config: {
    //               ...comboModel.config,
    //               selectedItem: target,
    //             },
    //           });
    //         }
    //       }

    //       executeAnimation(target, this.graph, focus);
    //     }
    //   } else {
    //     // 模糊搜索
    //     this.clickToolItem("search");
    //     // 清空方便实现重复搜索
    //     setTimeout(() => {
    //       // this.searchLabel = "";
    //     }, 1000);
    //   }
    // },

    specialId(prefix, id) {
      return prefix + id + SPECIAL;
    },

    handlePermission() {
      const isTrueRole =
        this.$store.getters.roles.includes("subnetTopology") ||
        this.$store.getters.roles.includes("administrator");
      return isTrueRole || [`topology:id:${this.currentTopoId}:edit`];
      // if (this.toolConfig.name === "default_topology") {
      //   return true;
      // } else {
      // }
    },
    isWholeNetTopo(name) {
      return isWholeNetTopo(name);
    },
    showNetwork() {
      this.$refs.syncIpNetwork.resetInputHeight();
    },

    // remoteMethod() {
    //   console.log("!");
    // },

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

    showAddResource(val) {
      this.clickToolItem("addResource", val);
    },
    checkNodeSelected() {
      const selectedNodes = this.graph.findAllByState("node", "selected");
      if (selectedNodes && selectedNodes.length > 1) {
        this.disabledDagreLayout = true;
      } else {
        this.disabledDagreLayout = false;
      }
    },

    getResourceStatistic() {},

    showStatistic() {
      this.tableData = [];
      try {
        // ! this code may carsh because of config is null or undefined, so using trycatch in case of this situation.
        let nodeList = this.graph
          .getNodes()
          .filter((item) => item.getModel().config.resourceInfo)
          .map((item) => item.getModel().config.resourceInfo);

        // 找出有效metaClass
        nodeList = nodeList.filter((item) => item.metaClass);



        const metaClassArr = Object.entries(
          groupBy(nodeList, (item) => item.metaClass)
        );

        metaClassArr.forEach((item) => {
          let row = {
            metaClass: this.__getMetaLabel(item[0]),
            count: item[1].length,
            onLine: 0,
            offLine: 0,
            unknown: 0,
          };

          item[1].forEach((device) => {
            if (
              device.workingState.toUpperCase() === "ONLINE" &&
              device.metaClass !== "hubDevice"
            ) {
              row.onLine++;
            } else if(device.workingState.toUpperCase() === 'UNKNOWN' || device.metaClass === "hubDevice") {
              row.unknown++;
            } else {
              row.offLine++;
            }
          });

          this.tableData.push(row);
        });

        this.tableData.sort((a, b) => {
          return b.count - a.count;
        });
      } catch (error) {
        console.error(error);
      }
    },

    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = "合计";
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
          sums[index] += "";
        } else {
          sums[index] = "N/A";
        }
      });

      return sums;
    },
    checkIfIpOrMac(val) { // 返回true，代表本拓扑图有此ip或者mac
      //NMS2-7903 【泰雷兹】通过上联设备进行IP/mac定位不到
      return false;
      let searchLabelIsIp = false;
      let searchLabelIsMac = false;
      if (utils.isIpAddress(val)) {
        searchLabelIsIp = true;
      } else if (utils.isMac(val)) {
        searchLabelIsMac = true;
      }
      this.searchLabelIsIp = searchLabelIsIp
      this.searchLabelIsMac = searchLabelIsMac
      // 如果此拓扑图有此IP或者MAC，则不出现定位按钮
      if (searchLabelIsIp || searchLabelIsMac) {
        if(searchLabelIsIp) {
          const ipOptions = this.searchResult.find(s => s.name === 'manageIP').options
          if(ipOptions.findIndex(io => io.label === val) >= 0) {
            this.removeLocationButtonDom()
            return true
          }
        } else if(searchLabelIsMac) {
          const macOptions = this.searchResult.find(s => s.name === 'MACaddress').options
          if(macOptions.findIndex(io => io.label === val) >= 0) {
            this.removeLocationButtonDom()
            return true
          }
        }
        this.createLocationButtonDom()
      } else {
        this.removeLocationButtonDom()
      }
      return false
    },
    startLocationNode() {
      const type = this.searchLabelIsIp ? "ip" : "mac";
      const term_node = this.graph.findById("term_node_id");
      this.graph.removeItem(term_node);
      const term_edge = this.graph.findById("term_edge_id");
      this.graph.removeItem(term_edge);

      const nodes = this.graph.getNodes();
      if (nodes.length > 0) {
        nodes.forEach((item) => {
          item.setState("selected", false);
        });
      }

      const edges = this.graph.getEdges();
      if (edges.length > 0) {
        edges.forEach((item) => {
          item.setState("selected", false);
        });
      }

      const combos = this.graph.getCombos();
      if (combos.length > 0) {
        combos.forEach((item) => {
          item.setState("selected", false);
        });
      }
      this.removeLinkIp();
      getByIpOrMac(type, this.searchLabel).then((res) => {
        if (res.status == 200) {
          let ips = [];
          let mac = "";
          let resourceId = null;
          this.locationData = res.data;
          const isTerminal = this.locationData.terminal;
          if (isTerminal) {
            if (this.locationData.terminalLocationModel) {
              if (
                this.locationData.terminalLocationModel.topologyList &&
                this.locationData.terminalLocationModel.topologyList.findIndex(
                  (item) => item.id === this.currentTopoId
                ) >= 0
              ) {
                this.locationNodeByInitSearchLabel();
                return;
              }
              this.topoListLocationPage =
                this.locationData.terminalLocationModel.topologyList;
              ips = this.locationData.terminalLocationModel.ips;
              mac = this.locationData.terminalLocationModel.mac;
              resourceId = this.locationData.terminalLocationModel.resourceId;
            } else {
              this.topoListLocationPage = [];
            }
          } else {
            if (this.locationData.topologyLocationModel) {
              if (
                this.locationData.topologyLocationModel.topologyList &&
                this.locationData.topologyLocationModel.topologyList.findIndex(
                  (item) => item.id === this.currentTopoId
                ) >= 0
              ) {
                this.locationNodeByInitSearchLabel();
                return;
              }
              this.topoListLocationPage =
                this.locationData.topologyLocationModel.topologyList;
              ips = this.locationData.topologyLocationModel.ips;
              mac = this.locationData.topologyLocationModel.mac;
              resourceId = this.locationData.topologyLocationModel.resourceId;
            } else {
              this.topoListLocationPage = [];
            }
          }
          if (
            (ips && ips.length > 0) ||
            (mac != null && mac !== "") ||
            (resourceId != null && resourceId !== "")
          ) {
            let item = this.graph.find("node", (node) => {
              return type === "ip"
                ? ips.includes(node.get("model").ip)
                : mac === node.get("model").mac;
            });
            if (!item && resourceId != null && resourceId !== "") {
              item = this.graph.find("node", (node) => {
                return node.get("model").resourceId === resourceId;
              });
            }
            if (item) {
              this.handleSelect({
                value: this.specialId(
                  type === "ip"
                    ? nodeLabelOptions[2].value.substring(0, 4)
                    : nodeLabelOptions[3].value.substring(0, 4),
                  item.get("model").id
                ),
                label:
                  type === "ip" ? item.get("model").ip : item.get("model").mac,
              });
              this.$refs.searchInput.suggestions = [];
            } else if (
              this.topoListLocationPage &&
              this.topoListLocationPage.length > 0
            ) {
              this.$refs.searchInput.suggestions = [];
              this.openTopoListLocationDialog();
            } else {
              this.$message.error("没有找到");
            }
          } else {
            this.$message.error("没有找到");
          }
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    // 进入拓扑图时，如果searchLabel不为空，则进行定位
    locationNodeByInitSearchLabel() {
      if (this.searchLabel == null || this.searchLabel === "") {
        return;
      }
      // 终端定位（不在拓扑中）
      if (
        this.locationData &&
        this.locationData.terminal &&
        this.locationData.terminalLocationModel
      ) {
        const linkResourceIds =
          this.locationData.terminalLocationModel.linkId.split(";");
        let linkIndex = -1;
        const linkNode = this.graph.find("node", (node) => {
          const idx = linkResourceIds.findIndex(
            (linkResourceId) =>
              node.get("model").resourceId === parseInt(linkResourceId)
          );
          if (idx >= 0) {
            linkIndex = idx;
            return true;
          }
          return false;
        });
        const linkPort =
          linkIndex >= 0
            ? this.locationData.terminalLocationModel.linkPort.split(";")[
                linkIndex
              ]
            : null;
        const linkResourceId =
          linkIndex >= 0 ? linkResourceIds[linkIndex] : null;
        this.addTerminateNode(
          linkNode,
          linkPort,
          linkResourceId,
          this.locationData.terminalLocationModel.linkIp
        );
        this.addTerminateEdge(linkNode, linkPort, linkResourceId);
      } else if (
        this.locationData &&
        !this.locationData.terminal &&
        this.locationData.topologyLocationModel
      ) {
        const resourceId = this.locationData.topologyLocationModel.resourceId;
        const currentNode = this.graph.find("node", (node) => {
          return node.getModel().resourceId === resourceId;
        });
        if (!currentNode) {
          console.trace('!!!');
          this.$message.error("没有找到");
          return;
        }
        if (
          utils.isIpAddress(this.searchLabel) &&
          this.searchLabel !== currentNode.getModel().ip
        ) {
          this.addLinkIp(currentNode, this.searchLabel, resourceId);
        }
        this.$nextTick(() => {
          currentNode.setState("selected", true);
          executeAnimation(currentNode, this.graph);
        });
      } else {
        this.$nextTick(() => {
          this.clickToolItem("search");
        });
      }
    },
    addTerminateNode(linkNode, linkPort, linkResourceId, linkIp) {
      let newNodeX = 0;
      let newNodeY = 0;
      if (linkNode) {
        const xy = this.calcBlankSpace(linkNode);
        newNodeX = xy[0];
        newNodeY = xy[1];
      } else {
        const rightTop = { x: [], y: [] };
        this.graph.getNodes().forEach((item) => {
          const model = item.getModel();
          rightTop.x.push(model.x);
          rightTop.y.push(model.y);
        });
        newNodeX = Math.max(...rightTop.x);
        newNodeY = Math.min(...rightTop.y);
      }
      const addModel = {
        id: "term_node_id",
        label: this.searchLabel,
        img: "/static/images/topo/terminal-location-node.svg",
        type: "topo-node-terminal",
        config: {
          linkNode: linkNode ? linkNode.getModel() : null,
          fontSize: this.topoConfig.nodeFontSize,
          linkResourceId: linkResourceId,
          linkPort: linkPort,
        },
        width: this.topoConfig.nodeSize,
        height: this.topoConfig.nodeSize,
        x: newNodeX,
        y: newNodeY,
      };
      if (this.topoConfig.labelColor) {
        addModel.style = {
          text: {
            color: this.topoConfig.labelColor,
          },
        };
      }
      this.graph.addItem("node", addModel);
      let newNode = null;
      this.$nextTick(() => {
        this.graph.getNodes().forEach((item) => {
          const model = item.getModel();
          if (
            model.resourceId === parseInt(linkResourceId) ||
            model.id === addModel.id
          ) {
            item.setState("selected", true);
            if (model.id === addModel.id) {
              newNode = item;
            }
          } else {
            item.setState("selected", false);
          }
        });
        const node = linkNode || newNode;
        if (
          linkIp != null &&
          linkIp !== "" &&
          linkIp !== linkNode.getModel().ip
        ) {
          this.addLinkIp(linkNode, linkIp, linkResourceId);
        }
        this.$nextTick(() => {
          node && executeAnimation(linkNode, this.graph);
        });
      });
    },
    addTerminateEdge(linkNode, linkPort, linkResourceId) {
      let edge = {
        id: "term_edge_id",
        config: {
          linkNode: linkNode ? linkNode.getModel() : null,
          linkPort: linkPort,
          linkResourceId: linkResourceId,
          linkLabelType: this.topoConfig.linkLabelType,
          fontSize: this.topoConfig.nodeFontSize,
        },
        type: "topo-edge-terminal",
        source: linkNode.get("model").id,
        target: "term_node_id",
        label: linkPort,
        style: {
          text: {
            color: this.topoConfig.lineTextColor,
          },
        },
        labelCfg: {
          style: {
            fill: this.topoConfig.labelColor,
          },
        },
      };
      this.graph.addItem("edge", edge);
    },
    addLinkIp(linkNode, linkIp, linkResourceId) {
      if (!linkNode) {
        return;
      }
      const group = linkNode.getContainer();
      const linkModel = linkNode.getModel();
      const linkConfig = linkModel.config;
      const boxWidth = linkModel.width;
      const boxHeight = linkModel.height;
      const textFontSize =
        linkConfig.fontSize || 12 || Math.round((boxWidth * 12) / 50);
      let indexHeight = (16 * textFontSize) / 16;
      if (linkConfig.nodeLabelType && linkConfig.nodeLabelType.length > 0) {
        const labelShapes = linkConfig.nodeLabelType.map(
          (label) => `node-text-shape-${label}`
        );
        const shapes = group.findAll(() => true);
        shapes.forEach((item) => {
          const shapeName = item.get("name");
          if (labelShapes.includes(shapeName)) {
            indexHeight += (16 * textFontSize) / 16;
          }
        });
      }
      group.addShape("text", {
        attrs: {
          text: linkIp,
          x: boxWidth / 2,
          y: Math.round(boxHeight + indexHeight - 8),

          fontSize: textFontSize,
          textAlign: "center",
          textBaseline: "middle",
          fill: "#34982A",
        },
        // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
        name: "link-ip-shape",
      });
    },
    removeLinkIp() {
      const group = this.graph.getGroup();
      const linkIpShape = group.find(function (item) {
        return item.get("name") === "link-ip-shape";
      });
      if (linkIpShape) {
        linkIpShape.getParent().removeChild(linkIpShape);
      }
    },
    openTopoListLocationDialog() {
      this.$refs.topoListLocation.openTopoListLocationDialog(
        this.topoListLocationPage
      );
    },
    calcBlankSpace(linkNode) {
      // 在linkNode的周围画一个距离linkNode 400到400+nodeSize的正方形环，然后看这个环内是否有空间能容纳终端图标
      const nodeSize = this.toolConfig.nodeSize + 40;
      const lx = linkNode.getModel().x;
      const ly = linkNode.getModel().y;
      const points = this.graph.getNodes().map((node) => {
        return [node.getModel().x, node.getModel().y];
      });
      const rightRange = {
        x: [lx + 400, lx + 400 + nodeSize],
        y: [ly - 400 - nodeSize, ly + 400 + nodeSize],
        nodes: [],
      };
      const leftRange = {
        x: [lx - 400 - nodeSize, lx - 400],
        y: [ly - 400 - nodeSize, ly + 400 + nodeSize],
        nodes: [],
      };
      const topRange = {
        x: [lx - 400, lx + 400],
        y: [ly - 400 - nodeSize, ly - 400],
        nodes: [],
      };
      const bottomRange = {
        x: [lx - 400, lx + 400],
        y: [ly + 400, ly + 400 + nodeSize],
        nodes: [],
      };
      for (let i = 0; i < points.length; i++) {
        const point = points[i];
        const nodex = point[0];
        const nodey = point[1];
        if (
          nodex >= lx + 400 &&
          nodex <= lx + 400 + nodeSize &&
          nodey >= ly - 400 - nodeSize &&
          nodey <= ly + 400 + nodeSize
        ) {
          rightRange.nodes.push(point);
        } else if (
          nodex >= lx - 400 - nodeSize &&
          nodex <= lx - 400 &&
          nodey >= ly - 400 - nodeSize &&
          nodey <= ly + 400 + nodeSize
        ) {
          leftRange.nodes.push(point);
        } else if (
          nodex >= lx - 400 &&
          nodex <= lx + 400 &&
          nodey >= ly - 400 - nodeSize &&
          nodey <= ly - 400
        ) {
          topRange.nodes.push(point);
        } else if (
          nodex >= lx - 400 &&
          nodex <= lx + 400 &&
          nodey >= ly + 400 &&
          nodey <= ly + 400 + nodeSize
        ) {
          bottomRange.nodes.push(point);
        }
      }
      rightRange.nodes.sort((a, b) => {
        const ay = a[1];
        const by = b[1];
        return ay - by;
      });
      leftRange.nodes.sort((a, b) => {
        const ay = a[1];
        const by = b[1];
        return ay - by;
      });
      topRange.nodes.sort((a, b) => {
        const ax = a[0];
        const bx = b[0];
        return ax - bx;
      });
      bottomRange.nodes.sort((a, b) => {
        const ax = a[0];
        const bx = b[0];
        return ax - bx;
      });
      if (rightRange.nodes.length == 0) {
        return [rightRange.x[0] + nodeSize / 2, ly];
      }
      if (leftRange.nodes.length == 0) {
        return [leftRange.x[0] + nodeSize / 2, ly];
      }
      if (topRange.nodes.length == 0) {
        return [lx, topRange.y[0] + nodeSize / 2];
      }
      if (bottomRange.nodes.length == 0) {
        return [lx, bottomRange.y[0] + nodeSize / 2];
      }

      if (rightRange.y[0] + nodeSize < rightRange.nodes[0][1]) {
        return [
          rightRange.x[0] + nodeSize / 2,
          (rightRange.y[0] + rightRange.nodes[0][1]) / 2,
        ];
      }
      if (
        rightRange.nodes[rightRange.nodes.length - 1][1] + nodeSize <
        rightRange.y[1]
      ) {
        return [
          rightRange.x[0] + nodeSize / 2,
          (rightRange.nodes[rightRange.nodes.length - 1][1] + rightRange.y[1]) /
            2,
        ];
      }
      for (let i = 0; i < rightRange.nodes.length - 1; i++) {
        const preNode = rightRange.nodes[i];
        const nextNode = rightRange.nodes[i + 1];
        if (preNode[1] + nodeSize <= nextNode[1]) {
          return [
            rightRange.x[0] + nodeSize / 2,
            (preNode[1] + nextNode[1]) / 2,
          ];
        }
      }
      if (leftRange.y[0] + nodeSize < leftRange.nodes[0][1]) {
        return [
          leftRange.x[0] + nodeSize / 2,
          (leftRange.y[0] + leftRange.nodes[0][1]) / 2,
        ];
      }
      if (
        leftRange.nodes[leftRange.nodes.length - 1][1] + nodeSize <
        leftRange.y[1]
      ) {
        return [
          leftRange.x[0] + nodeSize / 2,
          (leftRange.nodes[leftRange.nodes.length - 1][1] + leftRange.y[1]) / 2,
        ];
      }
      for (let i = 0; i < leftRange.nodes.length - 1; i++) {
        const preNode = leftRange.nodes[i];
        const nextNode = leftRange.nodes[i + 1];
        if (preNode[1] + nodeSize <= nextNode[1]) {
          return [
            leftRange.x[0] + nodeSize / 2,
            (preNode[1] + nextNode[1]) / 2,
          ];
        }
      }
      if (topRange.x[0] + nodeSize < topRange.nodes[0][0]) {
        return [
          (topRange.x[0] + topRange.nodes[0][0]) / 2,
          topRange.y[0] + nodeSize / 2,
        ];
      }
      if (
        topRange.nodes[topRange.nodes.length - 1][0] + nodeSize <
        topRange.x[1]
      ) {
        return [
          (topRange.x[1] + topRange.nodes[topRange.nodes.length - 1][0]) / 2,
          topRange.y[0] + nodeSize / 2,
        ];
      }
      for (let i = 0; i < topRange.nodes.length - 1; i++) {
        const preNode = topRange.nodes[i];
        const nextNode = topRange.nodes[i + 1];
        if (preNode[0] + nodeSize <= nextNode[0]) {
          return [(preNode[0] + nextNode[0]) / 2, topRange.y[0] + nodeSize / 2];
        }
      }
      if (bottomRange.x[0] + nodeSize < bottomRange.nodes[0][0]) {
        return [
          (bottomRange.x[0] + bottomRange.nodes[0][0]) / 2,
          bottomRange.y[0] + nodeSize / 2,
        ];
      }
      if (
        bottomRange.nodes[bottomRange.nodes.length - 1][0] + nodeSize <
        bottomRange.x[1]
      ) {
        return [
          (bottomRange.x[1] +
            bottomRange.nodes[bottomRange.nodes.length - 1][0]) /
            2,
          bottomRange.y[0] + nodeSize / 2,
        ];
      }
      for (let i = 0; i < bottomRange.nodes.length - 1; i++) {
        const preNode = bottomRange.nodes[i];
        const nextNode = bottomRange.nodes[i + 1];
        if (preNode[0] + nodeSize <= nextNode[0]) {
          return [
            (preNode[0] + nextNode[0]) / 2,
            bottomRange.y[0] + nodeSize / 2,
          ];
        }
      }
      return [lx, ly];
    },
    createLocationButtonDom() {
      const topoSuggestionDom = document.getElementsByClassName(
        "topo-search-suggestion "
      )[0];
      if (topoSuggestionDom) {
        const locationDiv = topoSuggestionDom.querySelector(".location-div");
        if (locationDiv) {
          const locationSpan = locationDiv.querySelector(".location-span");
          if (locationSpan) {
            locationSpan.innerHTML = this.searchLabelIsIp
              ? "IP定位"
              : "MAC定位";
          } else {
            const span = document.createElement("span");
            span.classList.add("location-span");
            span.innerHTML = this.searchLabelIsIp ? "IP定位" : "MAC定位";
            span.onclick = this.startLocationNode;
            locationDiv.appendChild(span);
          }
        } else {
          const div = document.createElement("div");
          div.classList.add("location-div");
          const span = document.createElement("span");
          span.classList.add("location-span");
          span.innerHTML = this.searchLabelIsIp ? "IP定位" : "MAC定位";
          span.onclick = this.startLocationNode;
          div.appendChild(span);
          topoSuggestionDom.appendChild(div);
        }
      }
    },
    removeLocationButtonDom() {
      const topoSuggestionDom = document.getElementsByClassName(
        "topo-search-suggestion "
      )[0];
      if(topoSuggestionDom) {
        const locationDiv = topoSuggestionDom.querySelector(".location-div");
        if (locationDiv) {
          const locationSpan = locationDiv.querySelector(".location-span");
          if (locationSpan) {
            locationSpan.onclick = null;
          }
          topoSuggestionDom.removeChild(locationDiv);
        }
      }
    },
    jumpInFromLocationTable() {
      const flag = this.checkIfIpOrMac(this.searchLabel)
      if(flag) {
        let item = this.graph.find("node", (node) => {
          return this.searchLabelIsIp
            ? node.get("model").ip === this.searchLabelIsIp
            : node.get("model").mac === this.searchLabelIsIp;
        })
        if(item) {
          this.removeLocationButtonDom()
          const nodes = this.graph.getNodes();
          if (nodes.length > 0) {
            nodes.forEach((item) => {
              item.setState("selected", false);
            });
          }

          const edges = this.graph.getEdges();
          if (edges.length > 0) {
            edges.forEach((item) => {
              item.setState("selected", false);
            });
          }

          const combos = this.graph.getCombos();
          if (combos.length > 0) {
            combos.forEach((item) => {
              item.setState("selected", false);
            });
          }
          item.setState("selected", true);
          executeAnimation(item, this.graph);
        } else {
          this.startLocationNode()
        }
      } else {
        this.startLocationNode()
      }
    },

    /**
     * 处理AP统计项点击事件
     */
    handleApStatItemClick(item) {
      console.log('AP统计项被点击:', item);
      // 可以在这里添加具体的处理逻辑
      // 例如：根据点击的统计项筛选或高亮显示对应的节点
      this.$message.info(`您点击了 ${item.label}`);
    }
  },
};
