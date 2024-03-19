import getNodes from "./nodes";
import getEdges from "./edges";

export default {
  methods: {
    onContextmenu(event) {
      event.preventDefault();
      event.stopPropagation();

      // 编辑态没有右键
      if (this.$refs["topoTool"].isEdit) {
        return;
      }

      let items = [];
      if (event.item) {
        const type = event.item.getType();
        const model = event.item.getModel();

        const { config } = model;
        if (config.isVirtualNode || config.hasDeleted) {
          return false;
        }

        if (type === 'node') {
          // 图元右键
          const nodes = getNodes(this, event.item);
          items = items.concat(nodes)
        }
        if (type === 'edge') {
          // 链路右键
          return false;
          const edges = getEdges(this, event.item);
          items = items.concat(edges)
        }
        if (items.length === 0) {
          return false;
        }
        this.$contextmenu({
          items,
          event,
          customClass: "custom-topo-class",
          zIndex: 9999,
          minWidth: 230,
        });
      }

    },
  },
};
