<template>
  <div class="main-topo-container" v-loading="loading">
    <TopoTool ref="topoTool" @emitToolsClick="emitToolsClick" v-bind="$attrs" />
    <div class="topo-graph">
      <div id="mountNode"></div>
    </div>
    <RightAttrBox ref="rightAttrBox" @updateNodeInfo="updateNodeInfo" />
  </div>
</template>

<script>
import G6 from "@antv/g6";

//组件
import TopoTool from "../childComps/TopoTool.vue";
import RightAttrBox from "../rightAttrBox/index.vue";

// 工具
import RegistryTopoNode from "../g6Tools/topoNode";
import * as GraphEvent from "../g6Tools/onEvent";
import {
  nodesToG6,
  nodesToServer,
  edgesToG6,
  edgesToServer,
} from "../g6Tools/utils";

import { getTopology, topologySave } from "@/api/topology";

export default {
  name: "MainTopoIndex",
  components: {
    TopoTool,
    RightAttrBox,
  },
  data() {
    return {
      currentTopoId: null,
      graph: null,
      topoData: { nodes: [], edges: [] },
      loading: false,
      config: {
        canvasX: 0,
        canvasY: 0,
      },
      editId: null,
    };
  },

  mounted() {
    try {
      const node = JSON.parse(window.localStorage.getItem("currentTopoNode"));
      if (node && node.isLeaf) {
        this.currentTopoId = node.id;
        this.getTopologyData(node.id);
      }
    } catch (error) {
      console.error("error", error);
    }
  },

  methods: {
    async getTopologyData(id) {
      this.loading = true;
      const { data, status, message } = await getTopology(id);
      this.loading = false;
      if (!data) {
        this.$message.info(message);
        return;
      }

      this.config = data.config;

      this.topoData.nodes = nodesToG6(data.elements);
      this.topoData.edges = edgesToG6(data.lines);
      this.initG6();
    },
    initG6() {
      RegistryTopoNode();
      const grid = new G6.Grid();

      // 为了辅助线生效，必须的处理
      // document.getElementsByClassName("app-main")[0].style.background = "none";
      if (this.graph) {
        this.graph.destroy();
      }

      this.graph = new G6.Graph({
        container: "mountNode", // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
        width: 1420, // Number，必须，图的宽度
        height: 820, // Number，必须，图的高度
        linkCenter: true,
        modes: {
          default: ["drag-canvas", "zoom-canvas"],
          editNode: ["drag-canvas", "zoom-canvas", "drag-node", "brush-select"],
          editEdge: [
            "drag-canvas",
            "zoom-canvas",
            { type: "create-edge", trigger: "drag" },
          ],
        },
        defaultNode: {
          type: "topo-node",
        },
        defaultEdge: {
          // type: "line",
          style: {
            stroke: "#52BC47",
            lineWidth: 2,
            endArrow: false,
            startArrow: false,
            lineAppendWidth: 20,
          },
          labelCfg: {
            style: {
              fill: "#fff",
              fontSize: 14,
            },
          },
        },
        nodeStateStyles: {
          hover: {
            // fill: "rgba(0,179,254,0.6)",
            lineWidth: 1,
            radius: 3,
            stroke: "#00B5FF",
          },
          selected: {
            fill: "rgba(0,179,254,0.6)",
            lineWidth: 1,
            radius: 3,
            stroke: "#00B5FF",
          },
        },
        edgeStateStyles: {
          hover: {
            // fill: "rgba(0,179,254,0.6)",
            lineWidth: 1,
            radius: 3,
            stroke: "#00B5FF",
          },
          selected: {
            fill: "rgba(0,179,254,0.6)",
            lineWidth: 3,
            radius: 3,
            stroke: "#00B5FF",
          },
        },

        plugins: [grid],
      });

      const graph = this.graph;
      graph.on("canvas:drop", (evt) => GraphEvent.canvasDrop.call(this, evt));

      graph
        .off("canvas:dragend")
        .on("canvas:dragend", (evt) =>
          GraphEvent.canvasDragend.call(this, evt)
        );

      graph.on("canvas:click", (evt) => GraphEvent.canvasClick.call(this, evt));

      graph.on("node:mouseenter", (evt) =>
        GraphEvent.nodeMouseenter.call(this, evt)
      );

      graph.on("node:mouseleave", (evt) =>
        GraphEvent.nodeMouseleave.call(this, evt)
      );

      graph.on("node:dragend", (evt) => {
        GraphEvent.nodeDragend.call(this, evt);
      });

      graph
        .off("node:click")
        .on("node:click", (evt) => GraphEvent.nodeClick.call(this, evt));

      graph.off("node:dblclick").on("node:dblclick", (evt) => {
        GraphEvent.nodeDoubleClick.call(
          this,
          evt,
          this.$refs["topoTool"].isEdit
        );
      });

      graph.on("edge:click", (evt) => GraphEvent.edgeClick.call(this, evt));

      graph.on("edge:dblclick", (evt) =>
        GraphEvent.edgeDoubleClick.call(
          this,
          evt,
          this.$refs["topoTool"].isEdit
        )
      );

      graph.on("aftercreateedge", (evt) => {
        // 调用了该方法以后，会将所有的 edge.type 描述为 "quadratic" 属性
        GraphEvent.aftercreateEdge.call(this);
      });

      graph.off("viewportchange").on("viewportchange", (evt) => {
        let matrix = evt.matrix;
        if (matrix) {
          this.config = {
            canvasX: parseInt(matrix[6]),
            canvasY: parseInt(matrix[7]),
            zoom: matrix[0],
          };
        }
      });

      graph.data(this.topoData); // 读取 Step 2 中的数据源到图上
      graph.render(); // 渲染图

      GraphEvent.aftercreateEdge.call(this);

      // graph.zoom(this.config.zoom);
      if (this.config) {
        graph.translate(
          parseInt(this.config.canvasX),
          parseInt(this.config.canvasY)
        );
      }
    },

    emitToolsClick(type, value) {
      if (!this.graph) {
        return;
      }
      if (type !== "addEdge") {
        this.graph.setMode("default");
      }
      switch (type) {
        case "preview":
          this.$refs["rightAttrBox"].toggleVisible(false);
          this.graph.setMode("default");
          break;
        case "edit":
          this.graph.setMode("editNode");
          break;
        case "save":
          this.save();
          break;

        case "addEdge":
          this.addEdge(value);
          break;

        case "zoomOut":
          this.graph.zoom(1.1);
          break;
        case "zoomIn":
          this.graph.zoom(0.9);
          break;
        case "labelColor":
          this.changeLabelColor(value);
          break;
        default:
          break;
      }
    },

    save() {
      const topologySaveData = {
        id: this.currentTopoId,
        config: this.config,
        elements: [],
        lines: [],
      };

      topologySaveData.config = this.config;

      const nodes = this.graph.getNodes();
      topologySaveData.elements = nodesToServer(nodes);

      const edges = this.graph.getEdges();
      topologySaveData.lines = edgesToServer(edges);
      this.loading = true;
      console.log("🚀 ~ save ~ topologySaveData:", topologySaveData);
      topologySave(topologySaveData).then((res) => {
        this.$message.success("保存成功");
        this.getTopologyData(this.currentTopoId);
      });
      // after save
    },

    addEdge(value) {
      if (value) {
        const findTempNode = this.graph
          .save()
          .nodes.some((item) => item.id.includes("temp"));
        this.graph.emit("canvas:click", {});
        this.graph.setMode("editEdge");
      } else {
        this.graph.setMode("default");
      }
    },
    changeCurrentTopo(id) {
      this.currentTopoId = id;
      if (this.graph) {
        this.graph.destroy();
      }
      this.getTopologyData(id);
    },
    updateNodeInfo(nodeData) {
      const item = this.graph.findById(this.editId);
      const model = item.getModel();
      const { x, y } = nodeData;
      const newModel = {
        ...model,
        ...nodeData,
      };
      this.graph.updateItem(item, newModel);
    },
    changeLabelColor(val) {
      const nodes = this.graph.getNodes();
      nodes.forEach((item) => {
        const model = item.getModel();
        this.graph.updateItem(item, {
          ...model,
          style: {
            text: {
              color: val,
            },
          },
        });
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.main-topo-container {
  position: relative;
  width: 100%;
  overflow: hidden;
  .topo-graph {
    width: 100%;
    height: calc(100vh - 180px);
  }
}
</style>
