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
  const ip = item.getModel().ip
  if(!ip) {
    return
  }
  let result = [];

  result.push({
    label: "自动发现",
    onClick: () => {
      lldpTopo.$refs["topoTool"].discovery.plan.ipRanges = [ip]
      lldpTopo.$refs["topoTool"].discoveryKey = lldpTopo.randomName(12)
      lldpTopo.$refs["topoTool"].discovery.visible = true
    },
  })

  showContextMenu();

  return result;

}

export default getNodes;
