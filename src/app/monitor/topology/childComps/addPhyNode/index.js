import resourceService from "@/api/cmdb/resourceService";
import ItemVue from "@/views/frame/components/LeftMenu/Item.vue";
import { topoNodeData } from "../../constant";
import recordService from "@/api/discovery/recordService";
import { formatEdgeLabel } from "../../g6Assets/utils";
import alarmService from "@/api/monitor/alarmService";
import { getHubLink } from "@/api/topology/index";
import { drawHubPath, handleHubPath } from "./hubPathAlgorithm";

export default {
  name: "AddPhyNode",
  props: ["topoConfig", "createNode", "graph"],
  data() {
    return {
      visible: false,
      tableConfig: {
        selectMode: "multi",
        height: 600,
        // propHeight: "70vh",
        // refresh: {
        //   topics: ""
        // },
        columns: [
          {
            name: "label",
            label: "资源名称",
            width: 120,
          },
          {
            name: "ip",
            label: "管理IP",
            type: "IP",
            width: 150,
            widthFixed: true,
          },
          {
            name: "metaClass",
            label: "资源类型",
            width: 80,
            type: "meta",
          },
          {
            name: "monitorState",
            label: "管理状态",
            width: 120,
            type: "template",
            enum: "monitor_state",
          },
          {
            name: "workingState",
            label: "运行状态",
            width: 120,
            type: "template",
            enum: "monitor_working_state",
          },
          {
            name: "description",
            label: "描述",
            width: 120,
          },
        ],
        operation: {
          width: 60,
          actions: [
            // { name: "del", label: "删除", icon: "delete", act: this.delSyslog },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      addNewHost: [],
      addNewSoftware: [],
    };
  },

  mounted() {},

  watch: {
    visible(newVal) {
      if (!newVal) {
        this.page = [];
        this.tableConfig.pageNum = 1;
      }
    },
  },

  methods: {
    queryList(config) {
      const resourceIds = this.graph
        .getNodes()
        ?.filter((item) => item.getModel().resourceId)
        .map((item) => item.getModel().resourceId);
      resourceService.pageResource(config, resourceIds).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },

    confirm(data = [], options) {
      let checks = [];
      if (data.length > 0) {
        checks = data;
      } else {
        checks = this.$refs["table"].getSelection();
      }
      this.visible = false;
      if (checks.length === 0) {
        return;
      }

      const rectSize = Math.ceil(Math.sqrt(checks.length));
      const center = this.graph.getViewPortCenterPoint();
      const graphCenter = this.graph.getCanvasByPoint(center.x, center.y);
      const startPoint = {
        x: center.x - graphCenter.x,
        y: center.y - graphCenter.y,
      };

      const rightTop = { x: [], y: [] };
      this.graph.getNodes().map((item) => {
        const model = item.getModel();
        rightTop.x.push(model.x);
        rightTop.y.push(model.y);
      });

      if (rightTop.x.length > 0) {
        startPoint.x = Math.max(...rightTop.x);
        startPoint.y = Math.min(...rightTop.y);
      }

      const createNodes = [];
      const nodesResourceIds = [];

      this.addNewHost = [];
      this.addNewSoftware = [];

      checks.forEach((item, index) => {
        const row = Math.floor(index / rectSize);
        const col = (index % rectSize) + 1;
        const addModel = {
          mac: item.mac,
          resourceClass: item.metaClass,
          resourceId: item.id,
          resourceType: "2",
          label: item.label,
          img: this.__getResourceIcon(item),
          type:
            this.topoConfig.nodeStyle === "normal"
              ? "topo-node"
              : "topo-node-card",
          config: { ...topoNodeData.config, resourceInfo: null },
          x: startPoint.x + 125 * col,
          y: startPoint.y + 100 * row,
        };

        if (item.hostId) {
          // config 支持前端自定义存储
          addModel.config.hostId = item.hostId;
          this.addNewSoftware.push(addModel);
        }

        if (this.__isMeta(item.metaClass, "host")) {
          this.addNewHost.push(addModel);
        }

        if (this.topoConfig?.nodeLabelType) {
          addModel.config.nodeLabelType = this.topoConfig.nodeLabelType;
        }

        createNodes.push(addModel);
        nodesResourceIds.push({ resourceId: item.id });
      });

      resourceService.topoPeek(nodesResourceIds).then((res) => {
        let list = res.data;
        list = this.__washResourceIcon(list);
        const graphNodes = [];

        createNodes.forEach((item) => {
          const newModel = { ...item };
          const resourceInfo =
            list.filter((dItem) => dItem.id === item.resourceId)[0] || {};
          newModel.config.resourceInfo = { ...resourceInfo };
          newModel.img = resourceInfo.icon || newModel.img;
          newModel.ip = resourceInfo.ip;
          const node = this.createNode(item, null, newModel);
          graphNodes.push(node);
        });

        // !http://192.168.7.24:8585/browse/NMS2-4403
        // graphNodes.forEach((item) => {
        //   const nodeItem = this.graph.findById(item.id);
        //   nodeItem.setState("selected", true);
        // });

        // render link
        this.createLink().then((res) => {
          this.graph.focusItem(graphNodes.at(-1).id, true, {
            easing: "easeCubic",
            duration: 400,
            // callback: () => {
            //   this.$emit("save");
            // },
          });
        });

        this.createHostToSoftwareLink();
        this.checkifHasHublink(createNodes);

        // 检查是否选中唯一combo
        const combos = this.graph.getCombos().filter((item) => {
          const states = item.getStates();
          if (states.includes("selected")) {
            return item;
          }
        })[0];

        if (combos) {
          createNodes.forEach((item) => {
            const node = this.graph.findById(item.id);
            // https://github.com/antvis/G6/issues/3479
            this.graph.updateComboTree(node, combos.getModel().id);
          });
        }

        if (options) {
          if (typeof options.cb === "function") {
            options.cb();
          }
        }
      });
    },

    createLink() {
      return new Promise((resolve, reject) => {
        const allNodes = this.graph.getNodes();
        const allResourceIds = [];
        const newResourceIds = [];
        allNodes.forEach((item) => {
          const model = item.getModel();
          if (model.resourceId) {
            allResourceIds.push(model.resourceId);
            if (model.id.includes("temp")) {
              newResourceIds.push(model.resourceId);
            }
          }
        });
        const allEdgesResourceIds = this.graph
          .getEdges()
          ?.filter((item) => item.getModel().resourceId)
          .map((item) => item.getModel().resourceId);

        //* 根据资源 id 查找资源上的链路
        resourceService.listResourceLinks(newResourceIds).then((res) => {
          const allLinks = res.data.rows;
          let createEdge = [];
          allLinks.forEach((item) => {
            if (
              allResourceIds.includes(item.toId) &&
              allResourceIds.includes(item.fromId)
            ) {
              // 资源都存在于拓扑图中，就可以划线

              let edge = {
                ...item,
                id: `temp_${item.id}`,
                config: { resourceInfo: null, arrow: "topo-line" },
                source: "",
                target: "",
                label: item.label,
                resourceClass: item.metaClass,
                resourceId: item.id,
                style: {},
                labelCfg: {
                  style: {
                    fill: this.topoConfig.labelColor,
                  },
                },
                fromResourceId: item.fromId,
                toResourceId: item.toId,
              };
              const source = allNodes.filter(
                (node) => node.getModel().resourceId === item.fromId
              )[0];
              const target = allNodes.filter(
                (node) => node.getModel().resourceId === item.toId
              )[0];
              const sourceModel = source.getModel();
              edge.source = sourceModel.id;
              const targetModel = target.getModel();
              edge.target = targetModel.id;
              if (
                sourceModel.config.resourceInfo.workingState.toUpperCase() === "OFFLINE" ||
                targetModel.config.resourceInfo.workingState.toUpperCase() === "OFFLINE"
              ) {
                edge.deviceOff = true;
              }

              let isExist = this.graph.findById(edge.id);
              if (allEdgesResourceIds.includes(item.id)) {
                isExist = true;
              }

              if (!isExist) {
                createEdge.push(edge);
              }
            }
          });

          const edgesResourceIds = createEdge.map((item) => ({
            resourceId: item.resourceId,
          }));

          const newEdgeId = edgesResourceIds.map((item) => item.resourceId);

          // 获取资源当前最大告警
          // alarmService.getMaxLevel(newEdgeId).then((res) => {
          //   console.log("🚀 ~ alarmService.getMaxLevel ~ res:", res);
          //   createEdge = createEdge.map((item) => {
          //     item.alarmLevel = 123;
          //     return item;
          //   });
          // });
          if (edgesResourceIds.length === 0) {
            resolve();
            return;
          }
          resourceService.topoPeek(edgesResourceIds).then((res) => {
            createEdge.forEach((item) => {
              const newModel = { ...item };
              const resourceInfo =
                res.data.filter((dItem) => dItem.id === item.resourceId)[0] ||
                {};
              newModel.config.resourceInfo = { ...resourceInfo };
              if (resourceInfo.stpStatus) {
                newModel.stpStatus = resourceInfo.stpStatus;
              }

              // 默认链路名称处理
              newModel.config.linkLabelType = this.topoConfig.linkLabelType;
              newModel.label = formatEdgeLabel(newModel);
              const getCurrentId = this.graph
                .getEdges()
                .map((item) => item.getModel().id);
              // ！必须判断当前绘制了哪些temp的链路，因为此处的绘制与hubPathAlgorithm的绘制有逻辑重叠之处，无法彻底避免，或者说没有避免的必要
              if (!getCurrentId.includes(newModel.id)) {
                this.graph.addItem("edge", newModel);
                this.graph.emit("aftercreateedge");
              }
            });
            resolve();
          });
        });
      });
    },

    createHostToSoftwareLink(options) {
      try {
        // *该方法创建的均为示意链路，表示主机与软件之间的关联关系
        // *无需考虑重复划线。因为基于新建图元的处理且该链路不做存储
        const allNodes = this.graph.getNodes();

        if (options) {
          if (options.event === "initG6") {
            // 拓扑图初始化线路补充逻辑
            const initNewSoftware = allNodes
              .filter((item) => item.getModel().config?.hostId)
              .map((item) => item.getModel());
            const allEdges = this.graph
              .getEdges()
              .map((item) => item.getModel());
            this.addNewSoftware = initNewSoftware;
          }
        }

        if (this.addNewSoftware.length > 0) {
          const allEdges = this.graph.getEdges().map((item) => item.getModel());
          // 根据 hostId 查找 host（resourceId）并画线
          this.addNewSoftware.forEach((softwareItem) => {
            const currentHostId = softwareItem.config.hostId;
            const sourceNode = allNodes?.filter(
              (item) => item.getModel().resourceId === softwareItem.resourceId
            )[0];
            const targetNode = allNodes?.filter(
              (item) => item.getModel().resourceId === currentHostId
            )[0];

            if (sourceNode && targetNode) {
              let edge = {
                config: {
                  notSave: true,
                  resourceInfo: null,
                  arrow: "topo-line",
                  isVirtualEdge: true,
                  disableLineDash: true,
                },
                source: "",
                target: "",
                label: "",
                resourceClass: "",
                style: { lineDash: [10, 2, 2, 4] },
                labelCfg: {
                  style: {
                    fill: this.topoConfig.labelColor,
                  },
                },
              };
              // const model = targetNode.getModel();
              edge.source = sourceNode.getModel().id;
              edge.target = targetNode.getModel().id;
              edge.id = `temp_${(Math.random() + 1)
                .toString(36)
                .substring(7)}_${new Date().getSeconds()}`;
              // 如果画的线已经存在，那么不画
              let ifExist = allEdges.find(
                (item) =>
                  item.source === edge.source && item.target === edge.target
              );
              if (!ifExist) {
                this.graph.addItem("edge", edge);
              }
            }
          });
        }

        if (this.addNewHost.length > 0) {
          this.addNewHost.forEach((hostItem) => {
            const currentHostId = hostItem.resourceId;
            const sourceNode = allNodes?.filter(
              (item) => item.getModel().resourceId === hostItem.resourceId
            )[0];
            const targetNode = allNodes?.filter(
              (item) => item.getModel().config.hostId === currentHostId
            );

            if (sourceNode && targetNode.length > 0) {
              targetNode.forEach((targetItem) => {
                if (
                  this.addNewSoftware.some(
                    (softwareItem) =>
                      softwareItem.resourceId ===
                      targetItem.getModel().resourceId
                  )
                ) {
                  return;
                }
                // !crazy: 这个地方一定要用新对象，因为g6 的 getModel 竟然依赖创建前的新对象
                let edge = {
                  config: {
                    resourceInfo: null,
                    arrow: "topo-line",
                    isVirtualEdge: true,
                  },
                  source: "",
                  target: "",
                  label: "",
                  resourceClass: "",
                  style: { lineDash: [10, 2, 2, 4] },
                  labelCfg: {
                    style: {
                      fill: this.topoConfig.labelColor,
                    },
                  },
                };
                edge.source = sourceNode.getModel().id;
                edge.target = targetItem.getModel().id;
                edge.id = `temp_${(Math.random() + 1)
                  .toString(36)
                  .substring(7)}_${new Date().getSeconds()}`;

                this.graph.addItem("edge", edge);
              });
            }
          });
        }

        this.graph.emit("aftercreateedge");
      } catch (error) {
        console.error(error);
      }
    },
    checkifHasHublink(nodes) {
      const newAddResourceIds = this.graph
        .getNodes()
        .filter(
          (item) =>
            item.getModel().id.includes("temp") && item.getModel().resourceId
        )
        .map((item) => item.getModel().resourceId);
      const currentNode = JSON.parse(
        window.localStorage.getItem("currentTopoNode")
      ) || { id: null, isLeaf: null };

      if (currentNode.id) {
        getHubLink(currentNode.id, newAddResourceIds).then((res) => {
          if (res.status === 200) {
            const { hubList, linkList } = res.data;
            const needToDraw = handleHubPath({
              nodes,
              linkList,
              hubList,
              graph: this.graph,
            });
            drawHubPath({ needToDraw, linkList, hubList, self: this });
          }
        });
      }
    },

    getMonitorStateColor(status) {
      if (status == "1") {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getWorkingStateColor(status) {
      if (status == "online") {
        return "online-color";
      } else if (status == "offline") {
        return "offline-color";
      } else {
        return "unknown-color";
      }
    },
  },
};
