import router from "../router";
import menuService from "./systemSetting/menu/menuService.js";
import store from "@/store";
import { Message } from "element-ui";
import menuChildren from "@/api/data/menuChildren.json";
import { markNodeLevel, preorderTraversal } from "@/utils/tree";

let homePage = "";
// 根据权限控制一级菜单逻辑
function filterMenuByPermission(menu) {
  preorderTraversal({
    root: menu,
    cb: ({ node, level, parent, }) => {
      if (parent && node.type === 'group' && node.children?.length ===0) {
        parent.children.splice(parent.children.indexOf(node), 1);
      }
    },
  });

  let result = menu.filter((item) => {
    if (item.name === "dev") {
      return true;
    }
    // 递归处理 item 和 item.children，当 item.permission 为空时，返回false 否则返回true

    function checkPermissionRecursive(menuItem) {
      // 如果当前项有权限定义，则返回true
      if (menuItem.permission) {
        return true;
      }

      // 如果没有子项，且没有权限定义，返回false
      if (!menuItem.children || menuItem.children.length === 0) {
        return false;
      }

      // 递归检查子项
      return menuItem.children.some(child => checkPermissionRecursive(child));
    }

    return checkPermissionRecursive(item);
  });

  return result;
}

export default {
  async init() {
    let res = await menuService.queryMenu();
    if (res != null && res.status == 200) {
      let menu = markNodeLevel({
        root: res.data.filter((m) => {
          const ifHasChildren = Boolean(m.children && m.children.length);
          const ifHasUrl = Boolean(m.url);
          const ifDashboard = m.type === 'dashboard';
          return ifHasChildren || ifHasUrl || ifDashboard;
        }),
      });
      // let permissionObj = {}
      // searchPermissionData(menu, permissionObj)
      // store.dispatch('permission/addPermissions', permissionObj)
      menu = filterMenuByPermission(menu);
      localStorage.setItem("menu", JSON.stringify(menu));
      this.setRouterData(menu);
    } else {
      Message.error("读取菜单失败：" + res.status + res.message);
    }
  },
  async setRouterData(categories) {
    let routes = [];
    for (let i = 0; i < categories.length; i++) {
      let item = categories[i];
      let selectable = item.children == null || item.children.length == 0;
      let route = {
        path: "/" + item.name,
        component: () => import("@/views/frame/index.vue"),
        name: item.name,
        title: item.title,
        alwaysShow: true,
        meta: {
          title: item.title,
          noCache: false,
          selectable: selectable,
          url: item.url,
          navs: [item.title],
          routeNames: [item.name],
          isLeaf: false,
          parameters: item.parameters,
        },
        children: [],
      };

      // 没有children，即一级叶子菜单
      if (selectable) {
        route = await setLevel1Route({ route, category: item });
      } else {
        // 有children，则将children放置进动态路由
        await queryCategory(
          route.children,
          item.children,
          route.meta.navs,
          route.meta.routeNames
        );
      }
      routes.push(route);
    }

    firstChild(routes);
    routes = [
      ...routes,
      {
        path: "/",
        component: () => import("@/views/frame/index.vue"),
        redirect: homePage,
      },
      {
        path: "/home",
        component: () => import("@/views/frame/index.vue"),
        redirect: homePage,
      },
      {
        path: "/Home",
        component: () => import("@/views/frame/index.vue"),
        redirect: homePage,
      },
      {
        path: "/*",
        component: () => import("@/views/frame/index.vue"),
        redirect: homePage,
        hidden: true,
      },
    ];
    router.addRoutes(routes);
  },
};

const setLevel1Route = async ({ route, category }) => {
  route = { ...route };
  const isHideLeftMenu = true;

  delete route.name;
  if(category.type === 'dashboard') {
    let props = null
    if (category.parameters.props != null) {
      props = category.parameters.props
      Object.assign(props, {
        name: category.name,
        type: "dashboard",
      })
    }
    route.children = [
      {
        path: "index",
        component: () => import(`@/app/dashboard/index.vue`),
        name: category.name,
        alwaysShow: true,
        meta: {
          title: category.title,
          noCache: false,
          navs: [category.title],
          routeNames: [category.name],
          isLeaf: true,
          parameters: category.parameters,
          isFirstLevel: true,
          isHideLeftMenu,
        },
        children: [],
        props: props
      },
    ];
  } else {
    route.children = [
      {
        path: "index",
        component: (resolve) => require([`@/app/${category.url}`], resolve),
        name: category.name,
        alwaysShow: true,
        meta: {
          title: category.title,
          noCache: false,
          navs: [category.title],
          routeNames: [category.name],
          isLeaf: true,
          parameters: category.parameters,
          isFirstLevel: true,
          isHideLeftMenu,
        },
        children: [],
      },
    ];
  }

  addMenuChildren({
    category,
    routeChildren: route.children,
    path: route.path,
    navs: route.meta.navs,
    routeNames: route.meta.routeNames,
    isHideLeftMenu,
  });


  return route;
};

const searchPermissionData = (datas, permissionObj) => {
  for (let i = 0; i < datas.length; i++) {
    const data = datas[i];
    let selectable = data.children == null || data.children.length == 0;
    if (selectable) {
      permissionObj[data.name] = data.actions;
    } else if (data.children && data.children.length > 0) {
      searchPermissionData(data.children, permissionObj);
    }
  }
};

const firstChild = (routes) => {
  if (!homePage) {
    homePage = routes[0].path;
  } else {
    const path = routes[0].path;
    homePage += "/" + path;
  }
  if (routes[0].children && routes[0].children.length) {
    firstChild(routes[0].children);
  } else {
    const homeMenu = routes[0];
    homeMenu._path = homePage;
    store.dispatch("menu/setHomeMenu", homeMenu);
  }
};

const queryCategory = async (route, categories, pNavs, pRouteNames) => {
  for (let i = 0; i < categories.length; i++) {
    let category = categories[i];
    let selectable = category.children == null || category.children.length == 0;
    if (!selectable) {
      await queryCategory(
        route,
        category.children,
        [...pNavs, category.title],
        [...pRouteNames, category.name]
      );
    } else {
      let subRoute = {
        path: category.name,
        name: category.name,
        alwaysShow: true,
        meta: {
          title: category.title,
          noCache: false,
          navs: [...pNavs, category.title],
          routeNames: [...pRouteNames, category.name],
          pRouteNames: [...pRouteNames],
          isLeaf: selectable,
          parameters: category.parameters,
        },
        children: [],
      };
      if (category.type === "dashboard") {
        subRoute.component = () => import(`@/app/dashboard/index.vue`);
        if (category.parameters != null) {
          if (category.parameters.props != null) {
            subRoute.props = category.parameters.props;
            Object.assign(subRoute.props, {
              name: subRoute.name,
              type: "dashboard",
            });
          }
        }
      } else if (category.type === "outer") {
        const { enableOpenTab } = category.parameters; // 是否打开新页签

        // 不打开新页签，使用iframe打开outer url
        if (!enableOpenTab) {
          subRoute.component = () => import(`@/app/outer/index.vue`);
          subRoute.meta.url = category.path;
        }
      } else if (category?.parameters?.tabs && category.type === "carousel") {
        subRoute.component = () => import('@/app/carouselPage/index.vue');
        subRoute.props = category.parameters.props || {};
        const { tabs, carouselInterval, } = category.parameters;
        Object.assign(subRoute.props, {
          props: {
            tabs,
            carouselInterval,
          }
        });
      } else if (category.url == null || category.url == "") {
        category.url = "@/views/frame/components/developing.vue";
        subRoute.component = () =>
          import(`@/views/frame/components/developing.vue`);
      } else if (category.url == "form/config/index.vue") {
        //form动态配置submenu
        subRoute.component = (resolve) =>
          require([`@/app/${category.url}`], resolve);
        subRoute.props = category.parameters.props;
        Object.assign(subRoute.props, { name: subRoute.name });
        buildFormChild(
          route,
          subRoute,
          subRoute.path,
          subRoute.meta.navs,
          subRoute.meta.routeNames,
          category.name
        );
      } else {
        subRoute.component = (resolve) =>
          require([`@/app/${category.url}`], resolve);
        if (category.parameters != null) {
          if (category.parameters.props != null) {
            subRoute.props = category.parameters.props;
            Object.assign(subRoute.props, { name: subRoute.name });
          }
        }
      }
      route.push(subRoute);
      addMenuChildren({
        category,
        routeChildren: route,
        path: subRoute.path,
        navs: subRoute.meta.navs,
        routeNames: subRoute.meta.routeNames,
      });
    }
  }
};

function addMenuChildren({ category, routeChildren, path, navs, routeNames, isHideLeftMenu }) {
  let children = menuChildren[category.name];
  if (children != null && children.length > 0) {
    children.map((item) => {
      routeChildren.push(
        buildChildRoute(
          item,
          path,
          navs,
          routeNames,
          category.name,
          isHideLeftMenu,
        )
      );
    });
  }
}

function buildFormChild(route, subRoute, path, navs, pRouteNames, menuName) {
  route.push(buildAdd(subRoute, path, navs, pRouteNames, menuName));
  route.push(buildEdit(subRoute, path, navs, pRouteNames, menuName));
  route.push(buildDetail(subRoute, path, navs, pRouteNames, menuName));
}

function buildAdd(subRoute, path, navs, pRouteNames, menuName) {
  return {
    path: path + "/" + path + "Add",
    component: (resolve) =>
      require([`@/app/${"form/config/add.vue"}`], resolve),
    name: subRoute.name + "Add",
    alwaysShow: true,
    meta: {
      title: "新增" + subRoute.meta.title,
      noCache: false,
      navs,
      routeNames: [...pRouteNames, subRoute.name + "Add"],
      pRouteNames: [...pRouteNames],
      isLeaf: true,
      menuName,
    },
    props: {
      category: subRoute.props.category,
      name: subRoute.props.name + "Add",
    },
    hidden: true,
  };
}

function buildEdit(subRoute, path, navs, pRouteNames, menuName) {
  return {
    path: path + "/" + path + "Edit/:name",
    component: (resolve) =>
      require([`@/app/${"form/config/edit.vue"}`], resolve),
    name: subRoute.name + "Edit",
    alwaysShow: true,
    meta: {
      title: "编辑" + subRoute.meta.title,
      noCache: false,
      navs,
      routeNames: [...pRouteNames, subRoute.name + "Edit"],
      pRouteNames: [...pRouteNames],
      isLeaf: true,
      menuName,
    },
    props: {
      category: subRoute.props.category,
      name: subRoute.props.name + "Edit",
    },
    hidden: true,
  };
}

function buildDetail(subRoute, path, navs, pRouteNames, menuName) {
  return {
    path: path + "/" + path + "Detail/:name",
    component: (resolve) =>
      require([`@/app/${"form/config/view.vue"}`], resolve),
    name: subRoute.name + "Detail",
    alwaysShow: true,
    meta: {
      title: subRoute.meta.title + "详情",
      noCache: false,
      navs,
      routeNames: [...pRouteNames, subRoute.name + "Detail"],
      pRouteNames: [...pRouteNames],
      isLeaf: true,
      menuName,
    },
    props: {
      category: subRoute.props.category,
      name: subRoute.props.name + "Detail",
    },
    hidden: true,
  };
}

function buildChildRoute(item, path, navs, pRouteNames, menuName, isHideLeftMenu) {
  return {
    path: path + "/" + item.path,
    // component: () => import(`@/app/${item.url}`),
    component: (resolve) => require([`@/app/${item.url}`], resolve),
    name: item.name,
    alwaysShow: true,
    meta: {
      title: item.title,
      noCache: false,
      navs,
      routeNames: [...pRouteNames, item.name],
      pRouteNames: [...pRouteNames],
      isLeaf: true,
      menuName,
      isHideLeftMenu,
    },
    props: (route) => {
      let sysProps = {};
      if (route.params != null && route.params.sysProps != null) {
        sysProps = { sysProps: route.params.sysProps };
      } else {
        sysProps = { sysProps: "" };
      }
      let props = item.props;
      if (props == null) {
        props = {};
      }
      let p = Object.assign(props, sysProps);
      return p;
    },
    hidden: true,
  };
}
