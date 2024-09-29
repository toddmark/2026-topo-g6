function showContextMenu(menuList, model) {

  setTimeout(() => {
    const menuContainer = document.getElementsByClassName("custom-topo-context")[0];
    menuContainer.style.opacity = 1;

    const { bottom, height } = menuContainer.getBoundingClientRect();

    if (bottom > 940) {
      menuContainer.style.top = 940 - height + 'px';
    }
  }, 100)
}

export const getNodes = (lldpTopo, item) => {
  let result = [];

  result.push({
    label: "自动发现",
    onClick: () => {
      lldpTopo.$refs["addPhyLink"].toggleVisible({ fromId: resourceIds[0], toId: resourceIds[1] });
    },
  })

  showContextMenu();

  return result;

}

export default getNodes;
