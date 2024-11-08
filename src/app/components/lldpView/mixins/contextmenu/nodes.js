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
  const selectedLLDPNodes = lldpTopo.graph.findAllByState("node", "selected").filter(item => {
    const model = item.getModel();
    return model.ip && model.isLLDPNode
  });
  let result = [];
  let ips = []
  if(selectedLLDPNodes && selectedLLDPNodes.length > 1) {
    selectedLLDPNodes.forEach(lnode => {
      const lModel = lnode.getModel()
      const linkTopoNodeResourceId = lModel.linkTopoNodeResourceId
      const siblingNodes = lldpTopo.lldpTopoData.nodes.filter(node => node.linkTopoNodeResourceId.findIndex(resourceId => linkTopoNodeResourceId.includes(resourceId))>=0)
      const siblingIps = siblingNodes.filter(sibling => sibling.ip != null && sibling.ip !== '').map(sibling => sibling.ip)
      if(siblingIps && siblingIps.length > 0) {
        ips.push(...siblingIps)
      }
    })
  } else {
    const linkTopoNodeResourceId = model.linkTopoNodeResourceId
    const siblingNodes = lldpTopo.lldpTopoData.nodes.filter(node => node.linkTopoNodeResourceId.findIndex(resourceId => linkTopoNodeResourceId.includes(resourceId))>=0)
    ips =siblingNodes.filter(sibling => sibling.ip != null && sibling.ip !== '').map(sibling => sibling.ip)
    if(!ips || ips.length === 0) {
      return
    }
  }
  ips = [...new Set(ips)]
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
