import { isObject, getObject } from "@/utils/index";

// 打开页面时，添加fromRoute参数
export const getOpenPageParams = (params = {}) => {
  const { vm: currentVm, to, close, isAddFromRoute = true } = params;
  const toIsObject = isObject(to);

  if (toIsObject) {
    if (!to.params) {
      to.params = {};
    }

    // 如果close为true是替换当前页面，那么不记录来源页面
    if (!close && isAddFromRoute) {
      to.params.__fromRoute = currentVm.$route;
    }
  }

  return { to, close };
};
// 在当前页面的实例中记录来源参数，__fromRoute
export const bindFromRouteToNextPageVnode = (params = {}) => {
  const { to, vm: currentVm } = params;
  const toIsObject = isObject(to);

  if (toIsObject) {
    const { __fromRoute } = to.params;
    if (__fromRoute) {
      currentVm.__fromRoute = __fromRoute;
    }
  }
};
// 返回上个页面时，判断是否存在__fromRoute，有则使用该参数跳转
export const getBackPageParams = (params = {}) => {
  let { vm: currentVm, to, close, backup, backToFrom = true } = params;
  const { __fromRoute } = currentVm;

  if (__fromRoute && backToFrom) {
    const { name, params, query } = __fromRoute;
    to = getObject(to);
    return { to: { ...to, name, params, query }, close };
  } else if (to) {
    let targetRoute = { to, close };

    // 使用 router.resolve 获取目标路由信息
    const resolvedRoute = currentVm.$router.resolve(to);

    // 检查目标路由是否存在以及是否有匹配的组件
    if (resolvedRoute.route.path === "/" && isObject(backup)) {
      // 目标路由不存在，不能导航
      targetRoute = backup;
    }

    return targetRoute;
  } else {
    return null;
  }
};
