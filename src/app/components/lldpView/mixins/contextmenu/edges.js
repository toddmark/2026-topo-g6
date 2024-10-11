import resourceService from "@/api/cmdb/resourceService.js"

export const getNodes = (mainTopo, item) => {
  const model = item.getModel();
  if(model.isLLDPEdge) {
    return
  }
  let result = [
    {
      label: "删除链路",
      onClick: () => {
        mainTopo.$hiteConfirm('确认删除选中的链路吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          deleteLink.call(mainTopo, model)
        }).catch(() => {
        }) 
      },
    }
  ]

  setTimeout(() => {
    const menuContainer = document.getElementsByClassName("custom-topo-context")[0];
    menuContainer.style.opacity = 1;
  }, 100)

  return result;
}

async function deleteLink(model) {
  const res = await resourceService.deletes(model.resourceId)
  if (res.status == 200) {
    this.$message({
      message: '删除成功',
      type: 'success',
      onClose: () => {
        this.init()
        this.topoRef.initTopo()
      }
    });
  } else {
    this.$errorTip("删除失败:" + res.message);
  }
}

export default getNodes;
