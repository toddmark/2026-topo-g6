import { topoNodeData, floatBg } from "../../constant";
import { globalConfigApplyElement, isVirtualNode } from "../../g6Assets/utils";

export default {
  data() {
    return {
      edgeAnchor: null,
      hoverTimer:  null,
    }
  },
  methods: {
    createNode(evt, type, model) {
      const typeStyle = {
        normal: "topo-node",
        card: "topo-node-card",
      };
      let tempModel = {
        ...topoNodeData,
        x: parseInt(evt.x) - 25,
        y: parseInt(evt.y) - 25,
        id: `temp_${(Math.random() + 1)
          .toString(36)
          .substring(7)}_${new Date().getSeconds()}`,
        label: `未命名节点_${new Date().toLocaleTimeString().substring(3)}`,
        type: typeStyle[this.config.nodeStyle],
      };

      if (this.config.labelColor) {
        tempModel.style = {
          text: {
            color: this.config.labelColor,
          },
        };
      }

      // 示意图元
      if (type === "virtualNode") {
        // tempModel.label = `未命名示意图元_${new Date().toLocaleTimeString().substring(3)}`;
        tempModel.label = "";
        tempModel.config = {
          ...tempModel.config,
          isVirtualNode: true,
          nodeLayer: 1,
        };
      }

      if (model) {
        tempModel = {
          ...tempModel,
          ...model,
          label: "",
        };
      }
      this.unSaveChange = true;
      tempModel = globalConfigApplyElement(tempModel, this.config);
      this.graph.addItem("node", tempModel);
      return tempModel;
    },

    createCombo(evt) {
      const comboId = `temp_${(Math.random() + 1)
        .toString(36)
        .substring(7)}_${new Date().getSeconds()}`;
      const model = {
        id: comboId,
        label: `未命名组_${new Date().toLocaleTimeString().substring(0)}`,
        showLabel: true,
        x: parseInt(evt.x),
        y: parseInt(evt.y),
        config: {
          labelPos: "outer",
          labelDir: "mid-bottom",
          fontSize: 12,
        },
        labelCfg: {
          style: { fill: this.config.labelColor },
        },
      };

      this.graph.createCombo(model, []);
      this.graph.updateCombos();
    },
    canvasDrop(evt) {
      const type = this.$refs["topoTool"]?.dragElementType;
      switch (type) {
        case "node":
        case "virtualNode":
          this.createNode(evt, type);
          break;
        case "combo":
          this.createCombo(evt);
          break;
      }
    },

    canvasDragstart(evt) {
      this.isDraging = true;
      // this.graph.get('canvas').set('localRefresh', false)
    },

    mousedown(evt) {
      if (evt.item) {
        const { controlPoints, style } = evt.item.getModel();

        if (controlPoints) {
          controlPoints.forEach((item, index) => {
            const distance = Math.sqrt(
              Math.pow(item.x - evt.x, 2) + Math.pow(item.y - evt.y, 2)
            );
            if (distance < 5) {
              this.edgeAnchor = { item: evt.item, index };
            }
          });
        }
      }
    },

    mouseup(evt) {
      if (this.edgeAnchor) {
        const edge = this.edgeAnchor.item;
        const { style } = edge.getModel();
        edge.update({
          style: {
            ...style,
            lineAppendWidth: 16,
          },
        });
        this.edgeAnchor = null;
      }
    },

    canvasMousemove(evt) {
      const { x, y } = evt;
      if (this.edgeAnchor) {
        const edge = this.edgeAnchor.item;
        const { style } = edge.getModel();
        edge.update({
          style: {
            ...style,
            lineAppendWidth: 0,
          },
        });
        const { controlPoints } = edge.getModel();
        controlPoints[this.edgeAnchor.index] = {
          ...controlPoints[this.edgeAnchor.index],
          x: evt.x,
          y: evt.y,
        };
        edge.update({
          controlPoints,
        });
      }
    },

    canvasClick(evt) {
      const nodes = this.graph.findAllByState("node", "selected");
      this.$refs["rightAttrBox"].toggleVisible(false);
      this.editId = null;
    },

    nodeMouseenter(evt) {
      // 处理 tooltip 中的数据展示
      const name = evt.target.get("name");

      this.timerMouseEnter(evt);

      const { item } = evt;
      const { id } = item.getModel();
      if (id) {
        if (!isVirtualNode(item.getModel()) && !id.includes(floatBg)) {
          item.toFront();
        }
      }
      this.graph.setItemState(item, "hover", true);
    },


  },
};
