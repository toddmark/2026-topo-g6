<template>
  <div class="main-topo-container">
    <TopoTool ref="topoTool" />
    <div class="topo-graph">
      <div id="mountNode"></div>
    </div>
  </div>
</template>

<script>
import G6 from "@antv/g6";
import TopoTool from "../topoComps/TopoTool.vue";
import TopoNode from "../g6Tools/topo-node";

export default {
  name: "HportalIndex",
  components: {
    TopoTool,
  },
  data() {
    return {};
  },

  mounted() {
    this.initG6();
  },

  methods: {
    initG6() {
      const data = {
        // 点集
        nodes: [
          // {
          //   id: "node1", // String，该节点存在则必须，节点的唯一标识
          //   x: 100, // Number，可选，节点位置的 x 值
          //   y: 100, // Number，可选，节点位置的 y 值
          // },
          // {
          //   id: "node2", // String，该节点存在则必须，节点的唯一标识
          //   x: 300, // Number，可选，节点位置的 x 值
          //   y: 300, // Number，可选，节点位置的 y 值
          // },
        ],
        // 边集
        edges: [
          // {
          //   source: "node1", // String，必须，起始点 id
          //   target: "node2", // String，必须，目标点 id
          // },
        ],
      };
      TopoNode();
      const grid = new G6.Grid();
      const graph = new G6.Graph({
        container: "mountNode", // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
        width: 2000, // Number，必须，图的宽度
        height: 1000, // Number，必须，图的高度
        modes: {
          default: ["drag-canvas", "zoom-canvas", "drag-node"], // 允许拖拽画布、放缩画布、拖拽节点
        },
        defaultNode: {
          type: "topo-node",
        },
        plugins: [grid],
      });

      graph.on("canvas:drop", (evt) => {
        const type = this.$refs["topoTool"].dragElementType;
        if (["node", "edge", "cluster"].includes(type)) {
          const model = {
            id: (Math.random() + 1).toString(36).substring(7),
            label: "node",
            x: evt.x - 25,
            y: evt.y - 25,
            type: "topo-node",
            size: [50, 50],
            style: {},
            labelCfg: {},
            stroke: 'black',
            img: '/static/images/topo/topo-editor/交换机.svg'
          };
          graph.addItem("node", model);
        }
      });

      graph.on("canvas:dragend", (evt) => {
        // console.log("🚀 ~ canvas:dragend ~ evt:", evt.x, evt.y);
      });

      graph.data(data); // 读取 Step 2 中的数据源到图上
      graph.render(); // 渲染图
    },
  },
};
</script>

<style lang="scss" scoped>
.main-topo-container {
  width: 100%;
  .topo-graph {
    width: 100%;
    height: calc(100vh - 180px);
  }
}
</style>
