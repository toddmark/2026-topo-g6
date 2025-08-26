// 导入依赖
import { debounce } from "lodash";
import { findNodeByLevelOrder } from "@/utils/tree";
import { getString } from "@/utils/index";

/**
 * 防抖处理路由变化
 * 使用防抖函数包装路由变化处理逻辑，避免频繁触发
 * @param {Object} args - 参数对象
 * @param {MessageEvent} args.event - 消息事件对象
 * @param {Array} args.categories - 菜单分类数据
 * @param {Object} args.vm - Vue组件实例
 * @param {Object} args.queue - 任务队列实例
 */
export const debouncedRouteChange = debounce((args = {}) => {
  // 解构参数
  const { event, categories, vm, queue } = args;
  const data = event.data;

  // 在菜单树中查找目标节点
  const targetNode = findNodeByLevelOrder({
    root: categories, // 菜单树根节点
    condition: ({ node }) => {
      // 条件函数：检查节点路径是否包含父路径
      const path = getString(node.path);
      const isTarget = path.indexOf(data.parentPath) > -1;
      return isTarget;
    },
  });

  // 如果找到目标节点，打开目标节点
  if (targetNode) {
    const name = targetNode.name;
    // 跳转到目标页面
    vm.$toPage(name);

    // 向目标iframe发送消息
    // 使用队列确保在子iframe加载完成后执行
    queue.add({
      func: () => {
        // 获取目标iframe元素
        const iframe = document.getElementById(`iframe_${name}`);
        // 准备要发送的数据，添加消息类型
        const postData = { ...data, type: "hite-inner-pagechange" };
        // 向目标iframe发送消息
        iframe.contentWindow.postMessage(postData, "*");
      },
    });
  } else {
    // 如果没有找到目标节点，说明是当前iframe内部的路由变化
    // 获取目标路径
    const toPath = data.to.fullPath;
    console.log(`☢️ ~ 路由跳转至:`, toPath);

    // 获取当前编辑区域的iframe
    var iframe = document.getElementById("iframe_edit_commonStored");

    // 更新iframe的redirect参数，实现内部路由跳转
    if (iframe && iframe.src) {
      const url = new URL(iframe.src);
      // 设置或更新redirect参数
      url.searchParams.set("redirect", toPath);
      // 更新iframe的src，触发页面跳转
      iframe.src = url.toString();
    }
  }
  // 防抖时间设置为10毫秒
}, 10);
