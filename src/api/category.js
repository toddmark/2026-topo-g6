import router from "../router";
import menuService from "./systemSetting/menu/menuService.js";
import store from "@/store";
import { Message } from "element-ui";
import menuChildren from "@/api/data/menuChildren.json";

let homePage = "";
export default {
  async init() {
    let res = await menuService.queryMenu();
    if (res != null && res.status == 200) {
      let menu = res.data;
      // let permissionObj = {}
      // searchPermissionData(menu, permissionObj)
      // store.dispatch('permission/addPermissions', permissionObj)
      menu[3].children[3].children.push({
        actions: [
          {
            flag: "0",
            label: "添加",
            name: "add",
            permission: "health:rule:add",
          },
          {
            flag: "0",
            label: "删除",
            name: "del",
            permission: "health:rule:del",
          },
          {
            flag: "0",
            label: "编辑",
            name: "edit",
            permission: "health:rule:edit",
          },
          {
            flag: "0",
            label: "执行",
            name: "exec",
            permission: "health:rule:exec",
          },
        ],
        children: [],
        description: "",
        flag: "0",
        icon: "",
        id: 46,
        name: "videoRules",
        parameters: {},
        path: "",
        permission: "video:rule:view",
        status: "1",
        title: "视频诊断设置",
        type: "inner",
        url: "operation/video/rules.vue",
      });

      menu[3].children.unshift({
        actions: [
          {
            flag: "0",
            label: "删除",
            name: "del",
            permission: "video:report:del",
          },
        ],
        children: [],
        description: "",
        flag: "0",
        icon: "sys_menu_video_report",
        id: 42,
        name: "videoReports",
        parameters: {},
        path: "",
        permission: "video:report:view",
        status: "1",
        title: "视频诊断报告",
        type: "inner",
        url: "operation/video/reports.vue",
      });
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

      !selectable &&
        (await queryCategory(
          route.children,
          item.children,
          route.meta.navs,
          route.meta.routeNames
        ));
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
    homePage += "/" + routes[0].path;
  }
  if (routes[0].children && routes[0].children.length) {
    firstChild(routes[0].children);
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
        subRoute.component = () => import(`@/app/outer/index.vue`);
        subRoute.meta.url = "http://" + category.path;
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
      let children = menuChildren[category.name];
      if (children != null && children.length > 0) {
        children.map((item) => {
          route.push(
            buildChildRoute(
              item,
              subRoute.path,
              subRoute.meta.navs,
              subRoute.meta.routeNames,
              category.name
            )
          );
        });
      }
    }
  }
};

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

function buildChildRoute(item, path, navs, pRouteNames, menuName) {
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
      isLeaf: true,
      menuName,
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
