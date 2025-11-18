import { renderHull, updateArrowColor } from "../../g6Assets/utils";
import GraphTool from "../../g6Class/graph.c";

export default {
  mounted() {
    // mock code
    // setTimeout(() => {
    //   const mock = {
    //     topology_alarm: [
    //       {
    //         elementId: 357,
    //         resourceId: 96,
    //         count: Math.round(Math.random() * 100) + 50,
    //         maxLevel: 4,
    //       },
    //       {
    //         elementId: 411,
    //         resourceId: 382,
    //         count: Math.round(Math.random() * 100) + 50,
    //         maxLevel: 1,
    //       },
    //       {
    //         elementId: 411,
    //         resourceId: 448,
    //         count: Math.round(Math.random() * 100) + 50,
    //         maxLevel: 1,
    //       },
    //     ],
    //     topology_indicator: [
    //       {
    //         elementId: 3,
    //         resourceId: 61,
    //         "link_status.per": 95,
    //       },
    //     ],
    //     topology_line_stp_status_change: [
    //       {
    //         resourceId: 2986,
    //         stpStatus: "xx",
    //       },
    //     ],
    //     topology_line_working_state_change: [
    //       {
    //         resourceId: 2237,
    //         workingState: "unknown",
    //       },
    //     ],
    //     storm_topology_change: [
    //       '{"alarmResourceIds":[45,203,41,31,10,11,107,108,77,78,79,80,81,83,84,539,540,541,542,543]}',
    //     ],
    //     topology_resource_working_state_change: [
    //       { onOffStatusEnum: "OFFLINE", resourceId: 58, time: 1712037810667 },
    //       { onOffStatusEnum: "OFFLINE", resourceId: 92, time: 1712037810711 },
    //       { onOffStatusEnum: "OFFLINE", resourceId: 110, time: 1712037809945 },
    //     ],
    //     topology_element_add: [
    //       {
    //         createdBy: "",
    //         createdTime: 1744862812088,
    //         flag: "1",
    //         fromId: 19345,
    //         fromResourceId: 9937,
    //         id: 19849,
    //         label: "你好cctv[FP/G(10)]_switch[xe1/28]",
    //         resourceClass: "PhysicalLink",
    //         resourceId: 10056,
    //         stpStatus: "F",
    //         toId: 19448,
    //         toResourceId: 10053,
    //         topologyId: 882,
    //         updatedBy: "",
    //         updatedTime: 1744862812088,
    //         workingState: "unknown",
    //       },
    //     ],
    //   };
    //   // this.listenWebsocket(mock);
    //   // this.listenLineColorStyle(mock);
    //   // this.listenLineDashStyle(mock);
    //   this.socketGraphChange(mock);
    //   // this.listenNodeState(mock);
    //   // this.refreshCurrentTopoByWS(mock);
    // }, 4000);
  },

  methods: {
    setLog(options) {
      const needDebug = window.localStorage.getItem("debug");
      if (!needDebug) {
        return;
      }
      if (options) {
        let time = new Date().toLocaleTimeString();
        const { topic, resourceId, ip, value } = options;
        window.localStorage.setItem(
          `${time}_ws_${topic}`,
          `${ip ?? ""},${resourceId}, update:${JSON.stringify(value)}`
        );
      }
    },
    listenWebsocket(val) {
      try {
        // topology_alarm  告警topic
        // {"elementId":3,"resourceId":3,"count":2}

        // topology_indicator 指标topic
        // {"elementId":3,"resourceId":3,"指标名称":""}

        // @ApiModelProperty("当前告警值") private Integer alarmCount;
        // @ApiModelProperty("当前配置的性能指标值") private String performanceValue;
        if (!val) {
          return;
        }

        if (val.topology_alarm) {
          const allResource = val.topology_alarm?.reduce((acc, cur, i) => {
            acc[cur.resourceId] = { count: cur.count, maxLevel: cur.maxLevel };
            return acc;
          }, {});

          let updateTree = false;
          this.graph?.getNodes()?.forEach((item) => {
            const { resourceId } = item.getModel();
            const condition = Object.keys(allResource).includes(
              resourceId?.toString()
            );

            if (condition) {
              updateTree = true;
              item.update({
                alarmCount: allResource[resourceId].count,
                maxLevel: allResource[resourceId].maxLevel,
              });
            }
          });

          this.graph?.getEdges()?.forEach((item) => {
            let model = item.getModel();
            const { resourceId } = model;
            const condition = Object.keys(allResource).includes(
              resourceId?.toString()
            );

            if (condition) {
              updateTree = true;

              model = updateArrowColor(model, {
                AlarmLevel: this.__getTopoAlarmLevel(),
                updateModel: {
                  alarmCount: allResource[resourceId].count,
                  maxLevel: allResource[resourceId].maxLevel,
                },
              });
              item.update({
                alarmCount: allResource[resourceId].count,
                maxLevel: allResource[resourceId].maxLevel,
                style: model.style,
              });
            }
          });

          if (updateTree) {
            // 更新子图告警数量
            this.$nextTick(() => {
              this.getLeftTree()?.getCategoryTree();
            });
          }

          this.sortLayerOrder();
        }

        if (val.topology_indicator) {
          const allPerformance = val.topology_indicator?.reduce(
            (acc, cur, i) => {
              acc[cur.resourceId] = cur;
              return acc;
            },
            {}
          );

          this.graph?.getNodes()?.forEach((item) => {
            const { resourceId, config } = item.getModel();
            const condition = Object.keys(allPerformance).includes(
              resourceId?.toString()
            );
            if (condition) {
              const { performance } = config;
              if (performance) {
                const { type, option } = performance;
                const name = performance.name;
                const val = allPerformance[resourceId][performance.name];
                if (performance.name && val) {
                  if (type === "range") {
                    item.update({ performanceValue: val });
                  }
                  if (
                    type === "options" &&
                    Number(option.val) === Number(val)
                  ) {
                    item.update({ performanceValue: val });
                  }
                }
              }
            }
          });

          this.graph?.getEdges()?.forEach((item) => {
            const { style, resourceId, config } = item.getModel();

            const condition = Object.keys(allPerformance).includes(
              resourceId?.toString()
            );
            if (condition) {
              const { performance } = config;
              const { type, option } = performance;
              let val = Number(allPerformance[resourceId][performance.name]);

              let color = "";
              if (!type || type === "range") {
                const defaultColors = ["#66bc57", "#f1cc3d", "#ec343e"];
                let colorList = [
                  defaultColors[0],
                  defaultColors[1],
                  defaultColors[2],
                ];
                if (config.performance.reverse) {
                  colorList = [
                    defaultColors[2],
                    defaultColors[1],
                    defaultColors[0],
                  ];
                }

                color = colorList[0];
                if (config.performance.range) {
                  const [min, max] = config.performance.range;
                  if (val > min && val < max) {
                    color = colorList[1];
                  } else if (val >= max) {
                    color = colorList[2];
                  }
                }
              }
              if (type === "options" && Number(option?.value) === val) {
                color = option?.color || "#66bc57";
              }

              item.update({
                style: {
                  ...style,
                  stroke: color,
                },
              });
            }
          });
        }

        const graphTool = new GraphTool(this.graph);
        graphTool.clearEagleEye(this.minimap);

      } catch (error) {
        console.error("error", error);
      }
    },

    listenLineDashStyle(val) {
      // 阻塞端口绘制
      if (val.topology_line_stp_status_change) {
        const linesChange = val.topology_line_stp_status_change?.reduce(
          (acc, cur, i) => {
            acc[cur.resourceId] = cur;
            return acc;
          },
          {}
        );
        const linesChangeResourceIds = val.topology_line_stp_status_change.map(
          (item) => item.resourceId
        );

        this.graph?.getEdges()?.forEach((item) => {
          const model = item.getModel();
          if (linesChangeResourceIds.includes(model.resourceId)) {
            // 画布更新 ， 环网链路
            item.update({
              stpStatus: linesChange[model.resourceId].stpStatus,
            });
          }
        });

        const graphTool = new GraphTool(this.graph);
        graphTool.clearEagleEye(this.minimap);

        this.sortLayerOrder();
      }
    },

    listenLineColorStyle(val) {
      if (val.topology_line_working_state_change) {
        const linesChange = val.topology_line_working_state_change?.reduce(
          (acc, cur, i) => {
            acc[cur.resourceId] = cur;
            return acc;
          },
          {}
        );
        const linesChangeResourceIds =
          val.topology_line_working_state_change.map((item) => item.resourceId);

        this.graph?.getEdges()?.forEach((item) => {
          let model = item.getModel();
          if (linesChangeResourceIds.includes(model.resourceId)) {
            let deviceOff = false;
            // 当且仅当链路状态为 unknown 或 online 时，且有一端设备掉线，此链路被认为疑似掉线
            if (
              ["UNKNOWN", "ONLINE"].includes(
                linesChange[model.resourceId].workingState?.toUpperCase()
              )
            ) {
              const source = item.getSource().getModel();
              const target = item.getTarget().getModel();
              if (
                source.config?.resourceInfo?.workingState?.toUpperCase() ===
                  "OFFLINE" ||
                target.config?.resourceInfo?.workingState?.toUpperCase() ===
                  "OFFLINE"
              ) {
                deviceOff = true;
              }
            }

            const currentLine = linesChange[model.resourceId];
            if (currentLine?.monitorState.toString() === "0") {
              deviceOff = false;
              linesChange[model.resourceId].workingState = "ONLINE";
            }

            // 这个topic 下面更新的是 workingState, 所以需要注意在updateArrowColor 也要更新
            model = updateArrowColor(model, {
              AlarmLevel: this.__getTopoAlarmLevel(),
              updateModel: {
                deviceOff,
                workingState: linesChange[model.resourceId].workingState,
              },
            });
            // 画布更新
            this.setLog({
              topic: "topology_line_working_state_change",
              ip: model.ip,
              resourceId: model.resourceId,
              value: {
                workingState: linesChange[model.resourceId].workingState,
                deviceOff,
                monitorState: currentLine?.monitorState,
              },
            });
            item.update({
              workingState: linesChange[model.resourceId].workingState,
              deviceOff,
              monitorState: currentLine?.monitorState,
              style: model.style,
            });
          }
        });

        this.sortLayerOrder();
      }
    },

    socketGraphChange(val) {
      // 网络风暴
      if (val.storm_topology_change) {
        const stormList = JSON.parse(
          val.storm_topology_change[0]
        ).alarmResourceIds;
        if (stormList.length > 0) {
          const resourceIds = stormList;
          const combosId = [];
          const nodesIds = this.graph
            .getNodes()
            .filter((item) => {
              const model = item.getModel();
              if (resourceIds.includes(model.resourceId)) {
                return true;
              }
            })
            .map((item) => {
              const model = item.getModel();
              if (model.parentId > 0) {
                combosId.push(model.parentId);
              }
              return model.id;
            });

          renderHull(this.graph, nodesIds, combosId, this.config);
        } else {
          // 清空网络风暴状态
          renderHull(this.graph, [], [], this.config);
        }
        const graphTool = new GraphTool(this.graph);
        graphTool.clearEagleEye(this.minimap);
      }
      // 清空网络风暴状态
      if(val.storm_config_change) {
        renderHull(this.graph, [], [], this.config);
      }
    },

    refreshCurrentTopoByWS(val) {
      if (val.topology_element_delete) {
        if (this.graph) {
          const { nodes } = this.graph.save();
          nodes.forEach((item) => {
            if (item.resourceId) {
              if (val.topology_element_delete.includes(item.resourceId)) {
                const findItem = this.graph.findById(item.id);
                this.graph.removeItem(findItem);
              }
            }
          });
        }
      }

      if (val.topology_line_delete) {
        const { edges } = this.graph.save();
        edges.forEach((item) => {
          if (item.resourceId) {
            if (val.topology_line_delete.includes(item.resourceId)) {
              const findItem = this.graph.findById(item.id);
              this.graph.removeItem(findItem);
            }
          }
        });
      }

      if (val.topology_element_add || val.topology_line_add) {

        this.setLog({
          topic: "topology_element_line_add",
          ip: "",
          resourceId: "",
          value: val,
        });
        const currentTopo = this.currentTopoId;
        const nodeTopoId = val.topology_element_add?.some(
          (item) => item.topologyId == currentTopo
        );
        const lineTopoId = val.topology_line_add?.some(
          (item) => item.topologyId == currentTopo
        );

        if (nodeTopoId || lineTopoId) {
          if (!this.isEdit) {
            this.refreshTopo({ notMove: true });
          }
        }
        const graphTool = new GraphTool(this.graph);
        graphTool.clearEagleEye(this.minimap);
      }
    },

    listenNodeState(val) {
      // val = {
      //   topology_resource_working_state_change: [
      //     { onOffStatusEnum: "OFFLINE", resourceId: 109, time: 1712037810667 },
      //     { onOffStatusEnum: "OFFLINE", resourceId: 92, time: 1712037810711 },
      //     { onOffStatusEnum: "OFFLINE", resourceId: 110, time: 1712037809945 },
      //   ],
      // };

      // console.log("val", val);

      if (val.topology_resource_working_state_change) {
        const nodesChange = val.topology_resource_working_state_change?.reduce(
          (acc, cur, i) => {
            acc[cur.resourceId] = cur;
            return acc;
          },
          {}
        );
        const nodesChangeResourceIds =
          val.topology_resource_working_state_change.map(
            (item) => item.resourceId
          );

        this.graph?.getNodes()?.forEach((item) => {
          const model = item.getModel();
          if (nodesChangeResourceIds.includes(model.resourceId)) {
            // 画布更新
            const { config } = item.getModel();
            if (!config.resourceInfo) {
              config.resourceInfo = {};
            }
            this.setLog({
              topic: "node_topology_resource_working_state_change",
              ip: model.ip,
              resourceId: model.resourceId,
              value: {
                workingState: nodesChange[model.resourceId].onOffStatusEnum,
              },
            });
            item.update({
              config: {
                ...config,
                resourceInfo: {
                  ...config.resourceInfo,
                  workingState: nodesChange[model.resourceId].onOffStatusEnum,
                },
              },
            });

            const relativeEdge = item.getEdges();
            const onOffStatusEnum =
              nodesChange[model.resourceId].onOffStatusEnum?.toUpperCase();
            if (onOffStatusEnum === "OFFLINE") {
              // 如果设备掉线了，与之相连的链路为 online 时处理为疑似告警
              relativeEdge.forEach((item) => {
                let model = item.getModel();
                if (
                  ["ONLINE", "UNKNOWN"].includes(
                    model.workingState?.toUpperCase()
                  ) &&
                  model.monitorState !== "0"
                ) {
                  model = updateArrowColor(model, {
                    AlarmLevel: this.__getTopoAlarmLevel(),
                    updateModel: { deviceOff: true },
                  });
                  this.setLog({
                    topic: "edge_topology_resource_working_state_change",
                    ip: model.ip,
                    resourceId: model.resourceId,
                    value: {
                      deviceOff: true,
                    },
                  });
                  item.update({
                    deviceOff: true,
                    style: model.style,
                  });
                }
              });
            } else {
              // 当设备恢复在线时，需要查找相关链路，或许相关链路的两端状态，均为在线，且链路本身也在线时，关闭疑似告警状态(deviceOff)
              relativeEdge.forEach((item) => {
                let model = item.getModel();
                if (model.deviceOff) {
                  const source = item.getSource().getModel();
                  const target = item.getTarget().getModel();
                  let setToFalse = false;
                  // 正常有状态的设备
                  if (
                    source.config?.resourceInfo?.workingState?.toUpperCase() !==
                      "OFFLINE" &&
                    target.config?.resourceInfo?.workingState?.toUpperCase() !==
                      "OFFLINE"
                  ) {
                    setToFalse = true;
                  }
                  // hub特殊处理
                  if (
                    source.resourceClass === "hubDevice" ||
                    target.resourceClass === "hubDevice"
                  ) {
                    setToFalse = true;
                  }

                  if (setToFalse) {
                    model = updateArrowColor(model, {
                      AlarmLevel: this.__getTopoAlarmLevel(),
                      updateModel: { deviceOff: false },
                    });

                    this.setLog({
                      topic: "edge_topology_resource_working_state_change",
                      ip: model.ip,
                      resourceId: model.resourceId,
                      value: {
                        deviceOff: false,
                      },
                    });
                    item.update({
                      deviceOff: false,
                      style: model.style,
                    });
                  }
                }
              });
            }
          }
        });

        const graphTool = new GraphTool(this.graph);
        graphTool.clearEagleEye(this.minimap);

        this.sortLayerOrder();
      }
    },
  },
};
