import { debounce } from "lodash";
import { findNodeByLevelOrder } from "@/utils/tree";
import { getString } from "@/utils/index";

export const debouncedRouteChange = debounce((args = {}) => {
  const { event, categories, vm, queue } = args;
  const data = event.data;

  const targetNode = findNodeByLevelOrder({
    root: categories,
    condition: ({ node }) => {
      const path = getString(node.path);
      const isTarget = path.indexOf(data.parentPath) > -1;
      return isTarget;
    },
  });

  // 如果找到目标节点，打开目标节点
  if (targetNode) {
    const name = targetNode.name;
    vm.$toPage(name);
    // postMessage 到新菜单
    // setTimeout 0 等待渲染完成
    queue.add({
      func: () => {
        const iframe = document.getElementById(`iframe_${name}`);
        const postData = { ...data, type: "hite-inner-pagechange" };
        iframe.contentWindow.postMessage(postData, "*");
      }
    });
  } else {
    // 如果没有找到目标节点，在当前iframe中打开
    const toPath = data.to.fullPath;
    console.log(`☢️ ~ toPath:`, toPath)
    var iframe = document.getElementById("iframe_edit_commonStored");
    // 替换iframe的src中的redirect参数为toPath
    if (iframe) {
      const url = new URL(iframe.src);
      url.searchParams.set('redirect', toPath);
      iframe.src = url.toString();
    }
  }


  // if (event.data.type == "hite-outer-pagechange") {
  //   this.$toPage({
  //     name: event.data.name,
  //     params: event.data.params,
  //     query: event.data.query,
  //     meta: event.data.params
  //   });
  // }
}, 10);
