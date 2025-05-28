import getNodes from "./nodes";
import getEdgeClickItems from "./edges";
import getCanvasMenu from "./canvas";
import { createTopoGraph } from "./nodesEvent";
import { isFloatImgById } from "../../../g6Assets/utils";

export default {
  methods: {
    onContextmenu(event) {
      // event.preventDefault();
      // event.stopPropagation();

      let items = [];
      if (event.item) {
        const type = event.item.getType();
        const model = event.item.getModel();
        if (model.type === "topo-node-terminal") {
          return false;
        }

        if (isFloatImgById(model.id)) {
          return false;
        }

        const { config } = model;

        const allSelectedNodes = this.graph.findAllByState("node", "selected");
        let authCheck = false;
        const toolPermission = this.$refs["topoTool"]?.handlePermission();
        if (toolPermission instanceof Array) {
          authCheck = toolPermission.every(val => this.$store.getters.permissions.includes(val))
        } else {
          authCheck = toolPermission;
        }

        if ( allSelectedNodes.length > 1 && authCheck) {
          // 选中多个图元
          items.push({
            label: "创建拓扑图",
            onClick: () => {
              createTopoGraph(this);
            },
          });
        } else {
          // 右键单个图元的判断条件
          const mode = this.graph.getCurrentMode();
          if (mode === "default" && config.isVirtualNode) {
            items.push({
              label: "删除图元",
              onClick: () => {
                this.graph.setItemState(event.item, "selected", true);
                this.delete({
                  callback: () => {
                    this.save();
                  },
                });
              },
            });
          }
          if (config.isVirtualEdge || config.hasDeleted) {
            return false;
          }

          if (config?.contextMenuInfo?.length > 0) {
            const checkedLength = config.contextMenuInfo.filter(
              (item) => item.checked
            ).length;
            if (checkedLength === 0) {
              return false;
            }
          }
        }

        if (type === "node") {
          // 物理图元右键
          const nodes = getNodes(this, event);
          if (nodes) {
            items = items.concat(nodes);
          }
        }
        if (type === "edge") {
          // 编辑态没有右键
          if (this.$refs["topoTool"].isEdit) {
            return;
          }
          // 链路右键
          const edges = getEdgeClickItems(this, event.item);
          items = items.concat(edges);
        }
        if (items.length === 0 || items.every((item) => item.label === "")) {
          return false;
        }

        this.$contextmenu({
          items,
          event,
          customClass: "custom-topo-context",
          zIndex: 9999,
          minWidth: 150,
        });
      }

      if (!event.item && event.target.isCanvas()) {
        const items = getCanvasMenu(this);
        if (items.length > 0) {
          this.$contextmenu({
            items,
            event,
            customClass: "custom-topo-context hide",
            zIndex: 9999,
            minWidth: 230,
          });
        }
      }
    },
  },
};
