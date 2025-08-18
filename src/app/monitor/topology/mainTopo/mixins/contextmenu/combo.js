const getComboClickItems = (mainTopo, item) => {
  let result = [];
  result.push({
    label: "删除",
    onClick: () => {
      mainTopo.graph.setItemState(item, "selected", true);
      mainTopo.$refs.contextMenuDeleteDialog.virtualNodeDelete();
    },
  });
  return result;
};

export default getComboClickItems;
