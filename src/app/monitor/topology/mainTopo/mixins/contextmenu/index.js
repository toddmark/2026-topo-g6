import getNodes from "./nodes";
import getEdges from "./edges";
import getCanvasMenu from "./canvas";

export default {
  methods: {
    onContextmenu(event) {
      // event.preventDefault();
      // event.stopPropagation();

      let items = [];
      if (event.item) {
        const type = event.item.getType();
        const model = event.item.getModel();

        const { config } = model;
        if (config.isVirtualNode || config.isVirtualEdge || config.hasDeleted) {
          return false;
        }

        if (config?.contextMenuInfo?.length > 0) {
          const checkedLength = config.contextMenuInfo.filter(item => item.checked).length;
          if (checkedLength === 0) {
            return false;
          }
        }

        if (type === 'node') {
          // 图元右键
          const nodes = getNodes(this, event);
          items = items.concat(nodes)
        }
        if (type === 'edge') {
          // 编辑态没有右键
          if (this.$refs["topoTool"].isEdit) {
            return;
          }
          // 链路右键
          const edges = getEdges(this, event.item);
          items = items.concat(edges)
        }
        if (items.length === 0 || items.every(item => item.label ==='')) {
          return false;
        }


        this.$contextmenu({
          items,
          event,
          customClass: "custom-topo-context",
          zIndex: 9999,
          minWidth: 230,
        });
      }

      if (!event.item && event.target.isCanvas()) {
        const items = getCanvasMenu(this);

        this.$contextmenu({
          items,
          event,
          customClass: "custom-topo-context hide",
          zIndex: 9999,
          minWidth: 230,
        });
      }

    },
  },
};
