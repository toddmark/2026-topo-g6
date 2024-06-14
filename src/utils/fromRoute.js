import { isObject } from "@/utils/index";

// 打开页面时，添加fromRoute参数
export const getOpenPageParams = (params = {}) => {
  const { vm: currentVm, to, close } = params;
  const toIsObject = isObject(to);

  if (toIsObject) {
    if (!to.params) {
      to.params = {};
    }

    // 如果close为true是替换当前页面，那么不记录来源页面
    if (!close) {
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
  const { vm: currentVm, to, close, backToFrom = true } = params;
  const toIsObject = isObject(to);
  const { __fromRoute } = currentVm;

  if (toIsObject && __fromRoute && backToFrom) {
    const { name, params, query } = __fromRoute;
    return { to: { ...to, name, params, query }, close };
  } else {
    return { to, close };
  }
};
