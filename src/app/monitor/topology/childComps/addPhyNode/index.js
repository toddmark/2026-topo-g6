import resourceService from "@/api/cmdb/resourceService";
import ItemVue from "@/views/frame/components/LeftMenu/Item.vue";
import { topoNodeData } from "../../constant";
import recordService from "@/api/discovery/recordService";
import { edgesToG6, formatEdgeLabel, getDefaultColor, globalConfigApplyElement } from "../../g6Assets/utils";
import alarmService from "@/api/monitor/alarmService";
import { getHubLink } from "@/api/topology/index";
import { drawHubPath, handleHubPath } from "./hubPathAlgorithm";
import { createHostToSoftwareEdge } from "./utils";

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
      cursorEvent: null,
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
    showVisible(event) {
      this.visible = true;
      if (event) {
        this.cursorEvent = event;
      }
    },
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

    /**
     * 确认添加物理节点主逻辑
     * @param {Array} data - 预选中的资源数据集合
     * @param {Object} options - 附加选项配置
     * @param {Function} options.cb - 操作完成后的回调函数
     */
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

      // 计算网格布局行列数，基于选中节点数量的平方根向上取整
      const rectSize = Math.ceil(Math.sqrt(checks.length));

      // 获取当前视图中心点坐标
      const center = this.graph.getViewPortCenterPoint();

      // 将视图中心点转换为画布坐标系
      const graphCenter = this.graph.getCanvasByPoint(center.x, center.y);

      // 初始化节点布局起始点坐标（基于视图中心调整）
      const startPoint = {
        x: center.x - graphCenter.x, // 水平方向起始坐标
        y: center.y - graphCenter.y, // 垂直方向起始坐标
      };

      // 收集所有现有节点的坐标，用于避免重叠
      const rightTop = { x: [], y: [] };
      this.graph.getNodes().map((item) => {
        const model = item.getModel();
        rightTop.x.push(model.x);
        rightTop.y.push(model.y);
      });

      // 当存在现有节点时，调整起始点到最右上方节点的右侧
      if (rightTop.x.length > 0) {
        startPoint.x = Math.max(...rightTop.x); // 取最大X值为新的起始X坐标
        startPoint.y = Math.min(...rightTop.y); // 取最小Y值为新的起始Y坐标
      }

      if(this.cursorEvent) {
        startPoint.x = this.cursorEvent.x - 100;
        startPoint.y = this.cursorEvent.y;
        this.cursorEvent = null;
      }

      // 创建节点模型和布局计算
      const createNodes = [];
      const nodesResourceIds = [];

      this.addNewHost = [];
      this.addNewSoftware = [];

      // 网格布局算法：为每个节点计算行列位置
      checks.forEach((item, index) => {
        // 计算当前节点在网格中的行列位置
        const row = Math.floor(index / rectSize); // 当前行号（从0开始）
        const col = (index % rectSize) + 1; // 当前列号（从1开始）

        // 生成节点坐标：每列间距125px，每行间距100px
        const crv = (this.topoConfig.nodeSize || 50) / 50
        const addModel = {
          mac: item.mac,
          resourceClass: item.metaClass,
          resourceId: item.id,
          resourceType: "2",
          label: item.label,
          img: this.__getResourceIcon(item),
          type: this.topoConfig.nodeStyle === "normal" ? "topo-node" : "topo-node-card",
          config: { ...topoNodeData.config, resourceInfo: null },
          x: startPoint.x + 125 * crv * col, // X坐标 = 起始X + 列号*125
          y: startPoint.y + 100 * crv * row, // Y坐标 = 起始Y + 行号*100
        };

        // 分类存储主机和软件资源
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

      // 获取资源详细信息并创建图形节点
      resourceService.topoPeek(nodesResourceIds).then((res) => {
        let list = res.data;
        list = this.__washResourceIcon(list);
        const graphNodes = [];

        createNodes.forEach((item) => {
          const newModel = { ...item };
          const resourceInfo = list.filter((dItem) => dItem.id === item.resourceId)[0] || {};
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

        // 这里需要去查询资源的最大告警等级和告警总数,然后更新设备状态
        this.updateAlarmInfoByAPI(graphNodes).then((res) => {
          const currentNodes = this.graph.getNodes();
          res.forEach((item, index) => {
            const node = currentNodes.find(
              (current) => current.getModel().resourceId === item.resourceId,
            );
            if (node) {
              const model = node.getModel();
              node.update({
                maxLevel: item.maxLevel,
                alarmCount: item.alarmCount,
              });
            }
          });
        });

        // render link
        this.createLink().then((res) => {
          // 聚焦到最后一个创建的节点
          this.graph.focusItem(graphNodes.at(-1).id, true, {
            easing: "easeCubic",
            duration: 400,
            // callback: () => {
            //   this.$emit("save");
            // },
          });

          if (options) {
            if (typeof options.cb === "function") {
              options.cb();
            }
          }
        });

        // 创建主机与软件间的虚拟连接
        this.createHostToSoftwareLink();

        // 检查并创建HUB特殊连接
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
            if (allResourceIds.includes(item.toId) && allResourceIds.includes(item.fromId)) {
              // 资源都存在于拓扑图中，就可以划线

              let edge = {
                ...item,
                id: `temp_${item.id}`,
                type: "topo-line",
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
                (node) => node.getModel().resourceId === item.fromId,
              )[0];
              const target = allNodes.filter((node) => node.getModel().resourceId === item.toId)[0];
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

              if (edge.monitorState !== "0") {
                if (
                  sourceModel.config?.resourceInfo?.workingState?.toUpperCase() === "OFFLINE" ||
                  targetModel.config?.resourceInfo?.workingState?.toUpperCase() === "OFFLINE"
                ) {
                  edge.deviceOff = true;
                }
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
              let newModel = { ...item };
              const resourceInfo =
                res.data.filter((dItem) => dItem.id === item.resourceId)[0] || {};
              newModel.config.resourceInfo = { ...resourceInfo };
              if (resourceInfo.stpStatus) {
                newModel.stpStatus = resourceInfo.stpStatus;
              }

              // 默认链路名称处理
              newModel.config.linkLabelType = this.topoConfig.linkLabelType;
              newModel.label = formatEdgeLabel(newModel);
              this.topoConfig.lineTextColor = getDefaultColor();
              newModel = globalConfigApplyElement(newModel, this.topoConfig, {
                AlarmLevel: this.__getTopoAlarmLevel(),
              });
              newModel = edgesToG6([newModel], this.topoConfig, this.graph, {
                AlarmLevel: this.__getTopoAlarmLevel(),
              })[0]

              const getCurrentId = this.graph
                .getEdges()
                .map((item) => item.getModel().id);
              // ！必须判断当前绘制了哪些temp的链路，因为此处的绘制与hubPathAlgorithm的绘制有逻辑重叠之处，无法彻底避免，或者说没有避免的必要
              if (!getCurrentId.includes(newModel.id)) {
                this.graph.addItem("edge", newModel);
                this.graph.emit("aftercreateedge");
              }
            });

            this.updateAlarmInfoByAPI(createEdge).then((res) => {
              const currentEdges = this.graph.getEdges();
              res.forEach((item, index) => {
                const edge = currentEdges.find(
                  (current) => current.getModel().resourceId === item.resourceId,
                );
                if (edge) {
                  const model = edge.getModel();
                  edge.update({
                    maxLevel: item.maxLevel,
                    alarmCount: item.alarmCount,
                  });
                }
              });
            });

            resolve();
          });
        });
      });
    },

    clearHostToSoftwareLink() {
      // 清理拓扑图中 model.config.lineLinkType === 'hostToSoftware' 的线路
      const edges = this.graph.getEdges();
      edges.forEach(edge => {
        const model = edge.getModel();
        if (model.config && model.config.lineLinkType === 'hostToSoftware') {
          setTimeout(() => {
            this.graph.removeItem(edge);
          },0)
        }
      });
    },
    createHostToSoftwareLink(options) {
      console.log(`☢️ ~ createHostToSoftwareLink ~ options:`, options)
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
            const allEdges = this.graph.getEdges().map((item) => item.getModel());
            this.addNewSoftware = initNewSoftware;
          }
        }

        if (this.addNewSoftware.length > 0) {
          const allEdges = this.graph.getEdges().map((item) => item.getModel());
          // 根据 hostId 查找 host（resourceId）并画线
          this.addNewSoftware.forEach((softwareItem) => {
            const currentHostId = softwareItem.config.hostId;
            const sourceNode = allNodes?.filter(
              (item) => item.getModel().resourceId === softwareItem.resourceId,
            )[0];
            const targetNode = allNodes?.filter(
              (item) => item.getModel().resourceId === currentHostId,
            )[0];

            if (sourceNode && targetNode) {
              let needToHide = false;
              const sourceModel = sourceNode.getModel();
              const targetModel = targetNode.getModel();

              // 新增逻辑：如果节点在一侧折叠的分组中，连线指向分组而不是节点
              let actualSourceNode = sourceNode;
              let actualTargetNode = targetNode;

              if (sourceModel.parentId) {
                const sourceCombo = this.graph.findById(sourceModel.parentId);
                if (sourceCombo && sourceCombo.getModel().collapsed) {
                  actualSourceNode = sourceCombo;
                }
              }

              if (targetModel.parentId) {
                const targetCombo = this.graph.findById(targetModel.parentId);
                if (targetCombo && targetCombo.getModel().collapsed) {
                  actualTargetNode = targetCombo;
                }
              }

              if (sourceModel.parentId && targetModel.parentId) {
                const sourceCombo = this.graph.findById(sourceModel.parentId);
                const targetCombo = this.graph.findById(targetModel.parentId);
                if (sourceCombo.getModel().collapsed && targetCombo.getModel().collapsed) {
                  needToHide = true;
                }
              }

              const edge = createHostToSoftwareEdge({
                sourceNode: actualSourceNode,
                targetNode: actualTargetNode,
                self: this,
              });
              console.log(`☢️ ~ createHostToSoftwareLink ~ edge:`, edge)
              // 如果画的线已经存在，那么不画
              let ifExist = allEdges.find(
                (item) => item.source === edge.source && item.target === edge.target,
              );
              if (!ifExist) {
                const newEdge = this.graph.addItem("edge", edge);
                if (needToHide) {
                  this.graph.hideItem(newEdge)
                }
              }
            }
          });
        }

        // 下面的代码针对先添加中间件，再添加主机时，才会走。这是个多对一的关系。
        if (this.addNewHost.length > 0) {
          this.addNewHost.forEach((hostItem) => {
            const currentHostId = hostItem.resourceId;
            const sourceNode = allNodes?.filter(
              (item) => item.getModel().resourceId === hostItem.resourceId,
            )[0];
            const targetNode = allNodes?.filter(
              (item) => item.getModel().config.hostId === currentHostId,
            );

            if (sourceNode && targetNode.length > 0) {
              targetNode.forEach((targetItem) => {
                if (
                  this.addNewSoftware.some(
                    (softwareItem) => softwareItem.resourceId === targetItem.getModel().resourceId,
                  )
                ) {
                  return;
                }
                const edge = createHostToSoftwareEdge({
                  sourceNode,
                  targetNode: targetItem,
                  self: this,
                });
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
        .filter((item) => item.getModel().id.includes("temp") && item.getModel().resourceId)
        .map((item) => item.getModel().resourceId);
      const currentNode = JSON.parse(window.localStorage.getItem("currentTopoNode")) || {
        id: null,
        isLeaf: null,
      };

      if (currentNode.id) {
        getHubLink(currentNode.id, newAddResourceIds).then((res) => {
          if (res.status === 200) {
            if (res.data) {
              const { hubList, linkList } = res.data;
              if (hubList && linkList) {
                const needToDraw = handleHubPath({
                  nodes,
                  linkList,
                  hubList,
                  graph: this.graph,
                });
                const startPoint = {
                  x: Math.max(...nodes.map((item) => item.x)),
                  y: Math.min(...nodes.map((item) => item.y)),
                };
                drawHubPath({
                  needToDraw,
                  linkList,
                  hubList,
                  self: this,
                  startPoint,
                });
              }
            }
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

    updateAlarmInfoByAPI(modelArr) {
      /*@param modelArr: getModel() 的数组集合*/
      let newModelArr = structuredClone(modelArr);
      return new Promise((resolve, reject) => {
        if (newModelArr instanceof Array) {
          const resourceIds = newModelArr.map((item) => {
            return item.resourceId;
          });
          alarmService.getAlarmLevelAndCountByResourceId(resourceIds).then((res) => {
            if (res.status === 200 && res.data.length > 0) {
              newModelArr = newModelArr.map((item) => {
                const newState = res.data.find((alarm) => alarm.resourceId === item.resourceId);
                if (newState) {
                  return {
                    ...item,
                    maxLevel: newState.alarmLevel,
                    alarmCount: newState.alarmCount,
                  };
                } else {
                  return {};
                }
              });
              newModelArr = newModelArr.filter((item) => item.resourceId);
              resolve(newModelArr);
            }
          });
        }
      });
    },
  },
};
