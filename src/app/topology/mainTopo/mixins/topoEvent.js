import G6 from "@antv/g6";

export default {
  methods: {
    aftercreateedge() {
      const graph = this.graph;
      const edges = graph.save().edges;
      G6.Util.processParallelEdges(edges);
      graph.getEdges().forEach((edge, i) => {
        graph.updateItem(edge, {
          curveOffset: edges[i].curveOffset,
          curvePosition: edges[i].curvePosition,
        });
      });
    },

    initTopoEvent() {
      const graph = this.graph;
      this.aftercreateedge();

      graph.on("canvas:drop", (evt) => {
        const graph = this.graph;
        const type = this.$refs["topoTool"].dragElementType;
        if (["node", "edge", "cluster"].includes(type)) {
          const model = {
            id: `temp_${(Math.random() + 1).toString(36).substring(7)}_${new Date().getSeconds()}`,
            label: `未命名_${new Date().toLocaleTimeString()}`,
            x: evt.x - 25,
            y: evt.y - 25,
            type: "topo-node",
            width: 50,
            height: 50,
            style: {
              "additionalProp1": {},
              "additionalProp2": {},
              "additionalProp3": {},
              "text": {
                color: "#eee",
              },
            },
            labelCfg: {},
            img: "/static/images/topo/topo-editor/商业交换机.svg",
            // img: "'ops/api/v1/icon/download/' + icon", img.src
            config: {
              tipInfo: [],
              contextMenuInfo: [],
              "additionalProp3": {}
            },
            // "name": "string",
            // "parentId": 0,
            // "resourceClass": "string",
            // "resourceId": 0,
            // "resourceType": "string",
            "showHalo": false,
            "showLabel": true,
            // "topologyId": 0,
          };
          graph.addItem("node", model);
        }
      });

      graph
        .off("canvas:dragend")
        .on("canvas:dragend", (evt) =>
        );

      graph.on("canvas:click", (evt) => {
        const graph = this.graph;
        const nodes = graph.findAllByState("node", "selected");
        nodes.forEach((item) => {
          item.clearStates("selected");
        });
        const edges = graph.findAllByState("edge", "selected");
        edges.forEach((item) => {
          item.clearStates("selected");
        });
        this.$refs["rightAttrBox"].toggleVisible(false);
      });

      graph.on("node:mouseenter", (evt) => {
        const graph = this.graph;
        const { item } = evt;
        graph.setItemState(item, "hover", true);
      });

      graph.on("node:mouseleave", (evt) => {
        const graph = this.graph;
        const { item } = evt;
        graph.setItemState(item, "hover", false);
      });

      graph.on("node:dragend", (evt) => {
        const { item } = evt;
        const { id } = item.getModel();
        this.$refs["rightAttrBox"]?.$refs["nodeEdit"]?.updateForm(item.getModel());
        this.editId = id;
      });

      graph
        .off("node:click")
        .on("node:click", (evt) => {
          const graph = this.graph;
          const currentMode = graph.getCurrentMode();
          const node = evt.item;
          if (currentMode === "default") {
            graph.setItemState(node, "selected", !node.hasState("selected")); // 切换选中
          }
        });

      graph.off("node:dblclick").on("node:dblclick", (evt) => {
        const { item } = evt;
        const { id } = item.getModel();
        if (this.$refs["topoTool"].isEdit) {
          this.$refs["rightAttrBox"].toggleVisible(item.getModel());
          this.editId = id;
        }
      });

      graph.on("edge:click", (evt) => {
        const graph = this.graph;
        const { item, target } = evt;
        graph.setItemState(item, "selected", !item.hasState("selected")); // 切换选中
      });

      graph.on("edge:dblclick", (evt) => {
        const { item } = evt;
        const { id } = item.getModel();
        if (this.$refs["topoTool"].isEdit) {
          this.$refs["rightAttrBox"].toggleVisible(item.getModel());
          this.editId = id;
        }
      });

      graph.on("aftercreateedge", (evt) => {
        // 调用了该方法以后，会将所有的 edge.type 描述为 "quadratic" 属性
        this.aftercreateedge();
      });

      graph.off("viewportchange").on("viewportchange", (evt) => {
        let matrix = evt.matrix;
        this.config.zoom = matrix[0];
        this.config.canvasX = matrix[6];
        this.config.canvasY = matrix[7];
      });
    }
  },
}
