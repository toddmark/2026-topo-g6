
const getCanvasMenu = (mainTopo) => {

  let result = [];
  if (!mainTopo.isEdit && mainTopo.getLeftTree().currentNode.name !== 'subnet') {
    result.push({
      label: "拓扑发现",
      name: "topo-discover",
      onClick: () => {
        mainTopo.$refs.RightMenuDiscoverEntry.visible = true;
      }
    })

    setTimeout(() => {
      const menuContainer = document.getElementsByClassName("custom-topo-context")[0];
      menuContainer.style.opacity = 1;
    }, 100)
  }

  result.push({
    label: "新增资源",
    name: "add-new-resource",
    onClick: () => {
      mainTopo.$refs.addResource.selectMetaAdd.visible = true;
    }
  })

  return result;
}

export default getCanvasMenu;
