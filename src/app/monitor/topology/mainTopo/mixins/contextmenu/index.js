import getNodes from "./nodes";
import getEdgeClickItems from "./edges";
import getComboClickItems from "./combo";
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
        if (this.mode === "widget") {
          return false;
        }
        if (model.type === "topo-node-terminal") {
          return false;
        }
        if (model.isAggregate) {
          return false;
        }

        // if (isFloatImgById(model.id)) {
        //   return false;
        // }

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
          if (config?.hasDeleted) {
            return false;
          }

          // 因为无论如何都有个删除按钮，所以没意义的判断，但是之前有用的判断，所以保留
          // if (config?.contextMenuInfo?.length > 0) {
          //   const checkedLength = config.contextMenuInfo.filter((item) => item.checked).length;
          //   if (checkedLength === 0) {
              // return false;
          //   }
          // }
        }

        if (type === "node") {
          // 物理图元右键
          const nodes = getNodes(this, event);
          if (nodes) {
            items = items.concat(nodes);
          }
        }
        if (type === "edge") {
          // 链路右键
          const edges = getEdgeClickItems(this, event.item);
          items = items.concat(edges);
        }


        if (type === 'combo') {
          const combos = getComboClickItems(this, event.item);
          items = items.concat(combos);
        }

        if (items.length === 0 || items.every((item) => item.label === "")) {
          return false;
        }

        // 权限校验逻辑
        items = filterByPermission({ menuItems: items, self: this });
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
        let items = getCanvasMenu(this, event);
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
