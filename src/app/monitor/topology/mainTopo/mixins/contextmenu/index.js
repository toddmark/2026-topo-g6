import getNodes from "./nodes";
import getEdgeClickItems from "./edges";
import getCanvasMenu from "./canvas";
import { createTopoGraph } from "./nodesEvent";
import { isFloatImgById } from "../../../g6Assets/utils";
import { filterByPermission } from "./permissionRule";

export default {
  methods: {
    onContextmenu(event) {
      // event.preventDefault();
      // event.stopPropagation();

      let items = [];
      if (event.item) {
        const type = event.item.getType();
        const model = event.item.getModel();
        if(this.mode ==='widget') {
          return false;
        }
        if (model.type === 'topo-node-terminal') {
          return false;
        }
        if (model.isAggregate) {
          return false;
        }

        if (isFloatImgById(model.id)) {
          return false;
        }

        const { config } = model;

        const allSelectedNodes = this.graph.findAllByState("node", "selected");
        if (allSelectedNodes.length > 1) {
          // 选中多个图元
          items.push({
            label: "创建拓扑图",
            name: "createTopoGraph",
            onClick: () => {
              createTopoGraph(this);
            },
          });
        } else {
          // 右键单个图元的判断条件
          const mode = this.graph.getCurrentMode();
          if (mode === "default" && config?.isVirtualNode) {
            items.push({
              label: "删除图元",
              onClick: () => {
                this.graph.setItemState(event.item, "selected", true);
                this.delete({
                  callback: () => {
                    this.save(() => {
                      this.$message.success("删除成功");
                    });
                  },
                });
              },
            });
          }
          if (config?.isVirtualEdge || config?.hasDeleted) {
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

        // 权限校验逻辑
        items = filterByPermission({menuItems: items, self: this});
        // 权限校验逻辑 end

        this.$contextmenu({
          items,
          event,
          customClass: "custom-topo-context",
          zIndex: 9999,
          minWidth: 150,
        });
      }

      if (!event.item && event.target.isCanvas()) {
        let items = getCanvasMenu(this);
        items = filterByPermission({ menuItems: items, self: this });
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
