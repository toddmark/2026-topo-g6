import { deleteEventHandle } from "./nodesEvent";

const getComboClickItems = (mainTopo, event) => {
  let result = [];
  result.push({
    label: "删除",
    onClick: () => {
      mainTopo.graph.setItemState(event.item, "selected", true);
      // mainTopo.$refs.contextMenuDeleteDialog.virtualNodeDelete();
      const allSelectedNodes = mainTopo.graph.findAllByState("node", "selected");
      const allSelectedEdges = mainTopo.graph.findAllByState("edge", "selected");
      deleteEventHandle(allSelectedNodes, allSelectedEdges, mainTopo, event).onClick();
    },
  });
  return result;
};

export default getComboClickItems;
