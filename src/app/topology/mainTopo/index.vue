<template>
  <div class="main-topo-container" v-loading="loading">
    <TopoTool ref="topoTool" @emitToolsClick="emitToolsClick" />
    <div class="topo-graph">
      <div id="mountNode"></div>
    </div>
  </div>
</template>

<script>
import { getTopology, topologySave } from "@/api/topology";
import G6 from "@antv/g6";
import TopoTool from "../topoComps/TopoTool.vue";

import RegistryTopoNode from "../g6Tools/topoNode";
import * as GraphEvent from "../g6Tools/graphOnEvent";

export default {
  name: "HportalIndex",
  components: {
    TopoTool,
  },
  data() {
    return {
      graph: null,
      topoData: { nodes: [], edges: [] },
      loading: false,
    };
  },

  mounted() {
    this.getTopologyData();
  },

  methods: {
    async getTopologyData() {
      const topologyId = 1;
      this.loading = true;
      const { data, status } = await getTopology(topologyId);
      this.loading = false;
      // handle element to nodes
      data?.elements.forEach((item) => {
        const { x, y, width, height, img, label, id } = item;
        let node = {
          x,
          y,
          size: [width, height],
          img,
          label,
          id: id.toString(),
        };
        this.topoData.nodes.push(node);
      });

      this.initG6();
    },
    initG6() {
      RegistryTopoNode();
      const grid = new G6.Grid();

      // 为了辅助线生效，必须的处理
      document.getElementsByClassName("app-main")[0].style.background = "none";

      this.graph = new G6.Graph({
        container: "mountNode", // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
        width: 1420, // Number，必须，图的宽度
        height: 820, // Number，必须，图的高度
        linkCenter: true,
        modes: {
          default: [
            "drag-canvas",
            "zoom-canvas",
            "drag-node",
            {
              type: "brush-select",
            },
          ],
          editEdge: ["drag-canvas", "zoom-canvas", "create-edge"],
        },
        defaultNode: {
          type: "topo-node",
        },
        defaultEdge: {
          type: "quadratic",
          style: {
            stroke: "#52BC47",
            lineWidth: 2,
            endArrow: true,
            startArrow: true,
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

      graph.on("canvas:dragend", (evt) =>
        GraphEvent.canvasDragend.call(this, evt)
      );

      graph.on("canvas:click", (evt) => GraphEvent.canvasClick.call(this, evt));

      graph.on("node:mouseenter", (evt) =>
        GraphEvent.nodeMouseenter.call(this, evt)
      );

      graph.on("node:mouseleave", (evt) =>
        GraphEvent.nodeMouseleave.call(this, evt)
      );

      graph
        .off("node:click")
        .on("node:click", (evt) => GraphEvent.nodeClick.call(this, evt));

      graph.on("edge:click", (evt) => GraphEvent.edgeClick.call(this, evt));

      graph.on("aftercreateedge", (evt) =>
        GraphEvent.aftercreateedge.call(this, evt)
      );

      graph.data(this.topoData); // 读取 Step 2 中的数据源到图上
      graph.render(); // 渲染图
    },

    emitToolsClick(type, value) {
      switch (type) {
        case "save":
          this.save();
          break;

        case "addEdge":
          this.addEdge(value);
          break;

        default:
          break;
      }
    },

    save() {
      const topologySaveData = {
        elements: [],
        id: 1,
      };
      const nodes = this.graph.getNodes();

      nodes.forEach((item) => {
        const { x, y, size, img, label, type, id } = item.getModel();
        let tempItem = {
          config: {
            additionalProp1: {},
            additionalProp2: {},
            additionalProp3: {},
          },
          height: size[1],
          img,
          label,
          // name: "string",
          parentId: 0,
          // resourceClass: "string",
          resourceId: 0,
          // resourceType: "string",
          // showHalo: "string",
          // showLabel: "string",
          topologyId: 1,
          type,
          width: size[0],
          x,
          y,
        };
        tempItem = id.includes("temp") ? tempItem : { ...tempItem, id };
        console.log("🚀 ~ nodes.forEach ~ id:", tempItem.id);
        topologySaveData.elements.push(tempItem);
      });
      console.log(
        "🚀 ~ nodes.forEach ~ topologySaveData.elements:",
        topologySaveData
      );
      this.loading = true;
      topologySave(topologySaveData).then((res) => {
        this.loading = false;
        this.$message.success("保存成功");
      });
    },

    addEdge(value) {
      if (value) {
        this.graph.emit("canvas:click", {});
        this.graph.setMode("editEdge");
      } else {
        this.graph.setMode("default");
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.main-topo-container {
  width: 100%;
  overflow: hidden;
  .topo-graph {
    width: 100%;
    height: calc(100vh - 180px);
  }
}
</style>
