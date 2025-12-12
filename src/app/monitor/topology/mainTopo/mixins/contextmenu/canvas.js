const getCanvasMenu = (mainTopo, event) => {
  let result = [];
  const permission = mainTopo.$store.getters.permissions;
  if (permission.includes("monitor:topology:discover") && !mainTopo.isEdit && mainTopo.getLeftTree().currentNode.name !== 'subnet') {
    result.push({
      label: "拓扑发现",
      name: "topo-discover",
      onClick: () => {
        mainTopo.$refs.RightMenuDiscoverEntry.visible = true;
      },
    });

    result.push({
      label: "邻居发现",
      name: "neighbor-discover",
      onClick: () => {
        mainTopo.neighborDiscoveryVisible = true;
      },
    });

    setTimeout(() => {
      const menuContainer = document.getElementsByClassName("custom-topo-context")[0];
      if (menuContainer) {
        menuContainer.style.opacity = 1;
      }
    }, 100)
  }

  // if (mainTopo.isEdit) {
  //   // 编辑态
  //   result.push({
  //     label: "添加物理图元",
  //     name: "topoAddPhyNode",
  //     onClick: () => {
  //       // mainTopo.$refs.RightMenuDiscoverEntry.visible = true;
  //       mainTopo.$refs["topoTool"].clickToolItem('addPhyNode', event);
  //     },
  //   });
  // }

  result.push({
    label: "新增资源",
    name: "resourceAdd",
    onClick: () => {
      mainTopo.$refs.addResource.selectMetaAdd.visible = true;
    },
  });

  return result;
};

export default getCanvasMenu;
