<template>
  <div class="main-topo-container">
    <TopoTool
      ref="topoTool"
      @emitToolsClick="emitToolsClick"
      v-bind="$attrs"
      :labelColor="config.labelColor"
    />
    <div class="topo-graph">
      <div
        class="mount-node"
        id="mountNode"
        :style="renderBackgroundImg()"
      ></div>
    </div>
    <RightAttrBox ref="rightAttrBox" @updateNodeInfo="updateNodeInfo" />

    <!-- 弹窗组件 -->
    <SyncSetVue ref="syncSetDialog" :value="syncSet" />
    <BackgroundSetVue
      ref="backgroundSetDialog"
      :value="config.backgroundSet"
      @renderFloatImg="renderFloatImg"
    />
  </div>
</template>

<script>
import G6 from "@antv/g6";

//组件
import TopoTool from "../childComps/TopoTool.vue";
import RightAttrBox from "../rightAttrBox/index.vue";
import SyncSetVue from "../childComps/sync/index.vue";
import BackgroundSetVue from "../childComps/backgroundSet/index.vue";

// 工具
import registryTopoNode from "../g6Assets/topoNode";
import tooltip from "../g6Assets/tooltip";

import {
  nodesToG6,
  nodesToServer,
  edgesToG6,
  edgesToServer,
} from "../g6Assets/utils";

// mixins
import emitToolsClick from "./mixins/toolEvent";
import topoEvent from "./mixins/topoEvent";
import contextmenu from "./mixins/contextmenu/index";
import { getTopology, topologySave } from "@/api/topology";

const originConfigInit = {
  canvasX: 0,
  canvasY: 0,
  zoom: 1,
  backgroundSet: {
    usePureColor: false,
    color: "#eee",
    bgImg: "",
    floatImg: "",
  },
  labelColor: "rgba(204, 204, 204, 1)",
};

export default {
  name: "MainTopoIndex",
  mixins: [emitToolsClick, topoEvent, contextmenu],
  components: {
    TopoTool,
    RightAttrBox,
    SyncSetVue,
    BackgroundSetVue,
  },
  data() {
    return {
      currentTopoId: null,
      graph: null,
      loading: false,
      graphTitle: " 拓扑图",
      editId: null,
      // topo接口数据，没有放在一个对象里，按功能拆分
      config: { ...originConfigInit },
      topoData: { nodes: [], edges: [] },
      syncSet: {
        syncAll: false,
        syncElement: false,
        syncLine: false,
        syncRule: [],
      },
      unSaveChange: false,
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

      if (data.config) {
        this.config = Object.assign(
          { ...originConfigInit },
          this.config,
          data.config
        );
      }

      const { syncAll, syncElement, syncLine, syncRule } = data;
      this.syncSet = {
        syncAll,
        syncElement,
        syncLine,
        syncRule,
      };

      this.graphTitle = data.label + this.graphTitle;

      this.topoData.nodes = nodesToG6(data.elements);
      this.topoData.edges = edgesToG6(data.lines);
      this.initG6();
    },

    initG6() {
      registryTopoNode();
      // const grid = new G6.Grid();
      const minimap = new G6.Minimap({
        size: [200, 150],
        className: "topo-tools-minimap",
      });

      // 为了辅助线生效，必须的处理
      // document.getElementsByClassName("app-main")[0].style.background = "none";
      if (this.graph) {
        this.graph.destroy();
      }

      this.graph = new G6.Graph({
        container: "mountNode", // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
        width: 1420, // Number，必须，图的宽度
        height: 820, // Number，必须，图的高度

        groupByTypes: false,
        linkCenter: true,
        modes: {
          default: ["drag-canvas", "zoom-canvas", "drag-node"],
          editNode: [
            "drag-canvas",
            "zoom-canvas",
            "drag-node",
            "brush-select",
            {
              type: "click-select",
              multiple: true,
              trigger: "ctrl",
              // selectNode: false
            },
          ],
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

        plugins: [
          // grid,
          minimap,
          tooltip(),
        ],
      });

      const graph = this.graph;

      if (typeof window !== "undefined") {
        const container = document.getElementById("mountNode");
        window.onresize = () => {
          if (!graph || graph.get("destroyed")) return;
          if (!container || !container.scrollWidth || !container.scrollHeight)
            return;

          graph.changeSize(container.scrollWidth, container.scrollHeight);
          console.log("🚀 ~ initG6 ~ container.scrollWidth, container.scrollHeight:", container.scrollWidth, container.scrollHeight)
        };
      }

      graph.data(this.topoData); // 读取 Step 2 中的数据源到图上
      graph.render(); // 渲染图

      if (this.config) {
        graph.zoom(this.config.zoom);
        graph.translate(this.config.canvasX, this.config.canvasY);
      }

      // 保存之后会重新走 initG6 逻辑需要处理编辑态
      if (this.$refs["topoTool"].isEdit) {
        this.graph.setMode("editNode");
      }

      // mixins
      this.initTopoEvent();
      // floatimg
      if (this.config.backgroundSet.floatImg) {
        this.renderFloatImg(this.config.backgroundSet.floatImg);
      }
    },

    save() {
      const topologySaveData = {
        id: this.currentTopoId,
        config: this.config,
        elements: [],
        lines: [],
        ...this.syncSet,
      };

      const nodes = this.graph.getNodes();
      topologySaveData.elements = nodesToServer(nodes);

      const edges = this.graph.getEdges();
      topologySaveData.lines = edgesToServer(edges);
      this.loading = true;

      topologySave(topologySaveData).then((res) => {
        if (res.status === 200) {
          this.unSaveChange = false;
          this.$message.success("保存成功");
          this.getTopologyData(this.currentTopoId);
        } else {
          this.$message.error(res.message);
          this.loading = false;
        }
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
        this.graph.setMode("editNode");
      }
    },

    delete() {
      // 查询所有选中的元素
      const nodes = this.graph.findAllByState("node", "selected");
      const edges = this.graph.findAllByState("edge", "selected");
      let isDelete = false;
      if (nodes.length === 0 && edges.length === 0) {
        this.$message.error("请先选择节点或链路");
        return;
      }
      edges.forEach((item) => {
        if (item) {
          isDelete = true;
          this.graph.removeItem(item);
        }
      });
      nodes.forEach((item) => {
        if (item) {
          isDelete = true;
          this.graph.removeItem(item);
        }
      });
      if (isDelete) {
        this.$message.success("删除成功,请点击【保存】!");
      }
    },

    changeCurrentTopo(id) {
      this.currentTopoId = id;
      if (this.graph) {
        this.graph.destroy();
      }
      this.$refs["topoTool"].isEdit = false;
      this.$refs["topoTool"].showAddList = false;
      this.$refs["rightAttrBox"].drawer = false;
      this.getTopologyData(id);
    },

    updateNodeInfo(nodeData) {
      this.unSaveChange = true;
      const item = this.graph.findById(this.editId);
      const model = item.getModel();
      const { x, y, img } = nodeData;
      const newModel = {
        ...model,
        ...nodeData,
      };

      console.log("🚀 ~ updateNodeInfo ~ newModel:", newModel);
      // 悬浮背景的特殊处理
      if (nodeData.id === "floatImgNode") {
        if (nodeData.isLock) {
          item.lock();
        } else {
          item.unlock();
        }
        this.config.backgroundSet.floatImg = nodeData;
      }

      this.graph.updateItem(item, newModel);
    },

    changeLabelColor(val) {
      const nodes = this.graph.getNodes();
      this.config.labelColor = val;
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

    renderFloatImg(item) {
      const attrbox = this.$refs["rightAttrBox"].$refs;
      if (attrbox["floatImgNode"]) {
        this.$refs["rightAttrBox"].toggleVisible(false);
      }

      const { img, label, width, height, x, y, isLock } = item;
      const id = "floatImgNode";
      let node = this.graph.findById(id);

      if (!img) {
        if (node) {
          this.graph.removeItem(node);
        }
        return;
      }
      const imgDom = document.createElement("img");
      const src = "ops/api/v1/icon/download/" + img;
      imgDom.src = src;
      imgDom.onload = () => {
        const model = {
          id,
          type: "topo-node",
          x: x || 0,
          y: y || 0,
          width: width || imgDom.width,
          height: height || imgDom.height,
          img,
          label,
          isLock: isLock || false,
        };

        if (node) {
          this.graph.updateItem(node, model);
        } else {
          node = this.graph.addItem("node", model);
        }

        if (item.isLock) {
          node.lock();
        } else {
          node.unlock();
        }
        node.toBack();

        // 更新需要提交的数据
        this.config.backgroundSet.floatImg = model;
      };
    },
    renderBackgroundImg() {
      if (this.config.backgroundSet.usePureColor) {
        return `background-color: ${this.config.backgroundSet.color};`;
      } else if (this.config.backgroundSet.bgImg) {
        return `background-image: url(ops/api/v1/icon/download/${this.config.backgroundSet.bgImg})`;
      }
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
    height: 100vh;
  }
  .mount-node {
    height: 100%;
    background-size: contain;
    background-position: center;
    background-repeat: no-repeat;
  }
}
</style>
<style lang="scss">
.topo-tools-minimap {
  display: none;
  position: absolute;
  right: 10px;
  bottom: 140px;
  border: 1px solid #e2e2e2;
}
.g6-component-tooltip {
  padding: 10px;
  width: 280px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 2px 2px 10px 0px rgba(0, 0, 0, 0.25);
  border-radius: 4px 4px 4px 4px;
  opacity: 1;
  border: 1px solid #cdcdcd;
  ul {
    margin: 0;
    padding: 0;
    .tip-item {
      margin: 0;
      margin-bottom: 10px;
      padding: 0;
      display: flex;
      justify-content: space-between;
      font-size: 14px;
      color: #262626;
    }
  }
}
</style>
