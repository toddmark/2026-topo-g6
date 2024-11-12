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
  if(!ip) {
    return
  }
  const selectedNodes = lldpTopo.graph.findAllByState("node", "selected").filter(item => {
    const model = item.getModel();
    return model.ip != null && model.ip !== ''
  });
  let result = [];
  let ips = []
  if(selectedNodes && selectedNodes.length > 1) {
    selectedNodes.forEach(lnode => {
      const lModel = lnode.getModel()
      if(lModel.isLLDPNode) {
        ips.push(lModel.ip)
        for(const topoNode of Object.values(lModel.topoNodeInfo)) {
          ips.push(topoNode.ip)
        }
      } else {
        const linkTopoNodeResourceId = lModel.resourceId
        const siblingNodes = lldpTopo.lldpTopoData.nodes.filter(node => node.isLLDPNode && node.linkTopoNodeResourceId.includes(linkTopoNodeResourceId+""))
        const siblingIps = siblingNodes.filter(sibling => sibling.ip != null && sibling.ip !== '').map(sibling => sibling.ip)
        if(siblingIps && siblingIps.length > 0) {
          ips.push(lModel.ip)
          ips.push(...siblingIps)
        }
      }
    })
  } else {
    if(model.isLLDPNode) {
      ips.push(model.ip)
      for(const topoNode of Object.values(model.topoNodeInfo)) {
        ips.push(topoNode.ip)
      }
    } else {
      const linkTopoNodeResourceId = model.resourceId
      const siblingNodes = lldpTopo.lldpTopoData.nodes.filter(node => node.isLLDPNode && node.linkTopoNodeResourceId.includes(linkTopoNodeResourceId+""))
      const siblingIps = siblingNodes.filter(sibling => sibling.ip != null && sibling.ip !== '').map(sibling => sibling.ip)
      if(siblingIps && siblingIps.length > 0) {
        ips.push(model.ip)
        ips.push(...siblingIps)
      }
    }
  }
  if(!ips || ips.length === 0) {
    return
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
