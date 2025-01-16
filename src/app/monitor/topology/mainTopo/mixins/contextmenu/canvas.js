
const getCanvasMenu = (mainTopo) => {

  let result = [];
  if (!mainTopo.isEdit) {
    result.push({
      label: "拓扑发现",
      name: "topo-discover",
      onClick: () => {
        console.log('maintopo', mainTopo);
      }
    })

    setTimeout(() => {
      const menuContainer = document.getElementsByClassName("custom-topo-context")[0];
      menuContainer.style.opacity = 1;
    }, 100)
  }

  return result;
}

export default getCanvasMenu;
