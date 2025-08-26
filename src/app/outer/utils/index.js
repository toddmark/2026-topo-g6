import { debounce } from "lodash";
import { findNodeByLevelOrder } from "@/utils/tree";
import { getString } from "@/utils/index";

export const debouncedRouteChange = debounce((args = {}) => {
  const { event, categories, vm } = args;
  // const data = event.data;
  const data = {
    type: "hite-outer-pagechange",
    href: "#/monitor/performance/detail/hiscom/51",
    parentPath: "/monitor/performance",
    to: {
      name: "performanceDetail",
      params: {
        meta: "hiscom",
        template: "resource",
        id: 51,
      },
      query: {},
      fullPath: "/monitor/performance/detail/hiscom/51",
    },
  };

  const targetNode = findNodeByLevelOrder({
    root: categories,
    condition: ({ node }) => {
      const path = getString(node.path);
      const isTarget = path.indexOf(data.parentPath) > -1;
      return isTarget;
    },
  });

  // 如果找到目标节点，打开目标节点
  if (targetNode && false) {
    vm.$toPage(targetNode.name);
    // postMessage 到新菜单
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


  console.log("event", event, node);
  // if (event.data.type == "hite-outer-pagechange") {
  //   this.$toPage({
  //     name: event.data.name,
  //     params: event.data.params,
  //     query: event.data.query,
  //     meta: event.data.params
  //   });
  // }
}, 10);
