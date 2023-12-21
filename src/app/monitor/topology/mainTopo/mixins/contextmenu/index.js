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
        if (type === 'node') {
          const nodes = getNodes(this, event.item);
          items = items.concat(nodes)
        }
        if (type === 'edge') {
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
          zIndex: 3,
          minWidth: 230,
        });
      }

    },
  },
};
