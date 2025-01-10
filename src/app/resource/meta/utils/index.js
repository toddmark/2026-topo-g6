function walkMeta(arr) {
  if(arr && arr.length > 0) {
    for(let i = arr.length - 1; i >= 0; i--) {
      const item = arr[i]
      if(item.disabled) {
        arr.splice(i, 1)
      } else if(item.children && item.children.length > 0) {
        walkMeta(item.children)
      }
    }
  }
}

export const removeDisabledMeta = (treeData) => {
  walkMeta(treeData.children)
}