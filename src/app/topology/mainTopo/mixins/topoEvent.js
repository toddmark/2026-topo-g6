import G6 from "@antv/g6";
import service from "@/api/display/indicator.js";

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
        const type = this.$refs["topoTool"].dragElementType;
        if (["node", "edge", "cluster"].includes(type)) {
          const model = {
            id: `temp_${(Math.random() + 1).toString(36).substring(7)}_${new Date().getSeconds()}`,
            label: `未命名_${new Date().toLocaleTimeString().substring(3)}`,
            x: evt.x - 25,
            y: evt.y - 25,
            type: "topo-node",
            width: 50,
            height: 50,
            style: {
              "text": {
                color: "#eee",
              },
            },
            labelCfg: {},
            img: "topology_node_default",
            config: {
              tipInfo: [],
              contextMenuInfo: [],
              performance: {},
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

      graph.on("canvas:dragend", (evt) => { });

      graph.on("canvas:click", (evt) => {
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
        const { item } = evt;
        graph.setItemState(item, "hover", true);

        // 处理 tooltip 中的数据展示
        const { config, resourceId } = item.getModel();
        if (resourceId) {
          try {
            const params = config.tipInfo.map(item => {
              return JSON.parse(item).name
            });
            service.getData(resourceId, params).then(res => {
              const tooltipDom = document.getElementsByClassName('g6-component-tooltip')[0];
              const liItems = tooltipDom.children[0]?.children;

              liItems && liItems.forEach(item => {
                const name = item.getAttribute('data-attr');
                const valueDom = item.getElementsByClassName('value')[0];
                if (name.includes('Usage')) {
                  // render progressbar
                  const numValue = parseInt(res.data[name]) || 0;
                  const progressHTML = `<div style="width: 170px;"
                    class="el-progress el-progress--line is-success el-progress--text-inside"
                  >
                    <div class="el-progress-bar">
                      <div class="el-progress-bar__outer" style="height: 16px; background-color: rgb(235, 238, 245);">
                        <div class="el-progress-bar__inner" style="width: ${numValue}%;">
                          <div class="el-progress-bar__innerText" style="color: #fff;">
                            ${numValue}%
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>`;
                  valueDom.innerHTML = progressHTML;
                } else {
                  valueDom.innerHTML = res.data[name];
                }
              })
            })
          } catch (error) {
            console.error("node:mouseenter ~ error:", error)
          }
        }
      });

      graph.on("node:mouseleave", (evt) => {
        const { item } = evt;
        const tooltipDom = document.getElementsByClassName('g6-component-tooltip')[0];
        // 快速滑动时，动画的延迟会让前后数据重叠，所以，直接干掉数据节点
        tooltipDom.innerHTML = '';
        graph.setItemState(item, "hover", false);
      });

      graph.on("node:dragend", (evt) => {
        const { item } = evt;
        const { id } = item.getModel();
        this.$refs["rightAttrBox"]?.$refs["nodeEdit"]?.updateForm(item.getModel());
        this.editId = id;
      });

      graph.on("node:click", (evt) => {
        const currentMode = graph.getCurrentMode();
        const node = evt.item;
        if (currentMode === "default") {
          graph.setItemState(node, "selected", !node.hasState("selected")); // 切换选中
        }
      });

      graph.on("node:dblclick", (evt) => {
        const { item } = evt;
        const { id } = item.getModel();
        if (this.$refs["topoTool"].isEdit) {
          this.$refs["rightAttrBox"].toggleVisible(item.getModel());
          this.editId = id;
        }
      });

      graph.on("edge:click", (evt) => {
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

      graph.on("contextmenu", (evt) => {
        this.onContextmenu(evt);
      })

      graph.on("aftercreateedge", (evt) => {
        // 调用了该方法以后，会将所有的 edge.type 描述为 "quadratic" 属性
        this.aftercreateedge();
      });

      graph.on("viewportchange", (evt) => {
        let matrix = evt.matrix;
        if (this.config) {
          this.config.zoom = matrix[0];
          this.config.canvasX = matrix[6];
          this.config.canvasY = matrix[7];
        }
      });
    }
  },
}
