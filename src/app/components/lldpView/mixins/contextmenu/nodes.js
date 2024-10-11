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
  const model = item.getModel()
  const ip = model.ip
  if(!ip || !model.isLLDPNode) {
    return
  }
  let result = [];
  const linkTopoNodeResourceId = model.linkTopoNodeResourceId
  const siblingNodes = lldpTopo.lldpTopoData[linkTopoNodeResourceId].nodes
  let ips =siblingNodes.filter(sibling => sibling.ip != null && sibling.ip !== '').map(sibling => sibling.ip)
  if(!ips || ips.length === 0) {
    return
  }
  result.push({
    label: "自动发现",
    onClick: () => {
      lldpTopo.$refs["topoTool"].discovery.plan.ipRanges = ips
      lldpTopo.$refs["topoTool"].discoveryKey = lldpTopo.randomName(12)
      lldpTopo.$refs["topoTool"].discovery.visible = true
    },
  })

  showContextMenu();

  return result;

}

export default getNodes;
