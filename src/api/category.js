import menuService from './menuService.js';
import router from '../router';
import routerService from './routerService.js';
let homePage = '';
export default {
  async init() {
    let res = await menuService.queryMenu();
    if (res != null && res.status == 200) {
      let menu = res.data;
      localStorage.setItem("menu",JSON.stringify(menu));
      this.setRouterData(menu);
    } else {
      this.$message.error("读取菜单失败：" + res.status + res.message);
    }
  },
  async setRouterData(categories) {
    let routes = [];
    for (let i = 0; i<categories.length; i++) {
      let item = categories[i]
      let selectable = (item.children == null || item.children.length == 0);
      let route = {
        path: "/" + item.name,
        component: () => import('@/views/frame/index.vue'),
        name: item.name,
        title: item.title,
        alwaysShow: true,
        meta: { title: item.title, noCache: false, selectable: selectable, url: item.url, navs: [item.title], routeNames: [item.name], isLeaf: false},
        children: []
      };

      item.children && item.children.length && (await queryCategory(route.children, item.children, item, route.meta.navs, route.meta.routeNames));
      routes.push(route);
    }

    firstChild(routes)
    routes = [...routes, {
      path: '/',
      component: () => import('@/views/frame/index.vue'),
      redirect: homePage
    },
    {
      path: '/home',
      component: () => import('@/views/frame/index.vue'),
      redirect: homePage
    },
    {
      path: '/Home',
      component: () => import('@/views/frame/index.vue'),
      redirect: homePage,
    }]
    router.addRoutes(routes);

    var infoStr = JSON.stringify(routes);

    sessionStorage.setItem("route_info", infoStr);
  }
}

const firstChild = (routes) => {
  if (!homePage) {
    homePage = routes[0].path
  } else {
    homePage += '/' + routes[0].path
  }
  if (routes[0].children && routes[0].children.length) {
    firstChild(routes[0].children)
  }
}

const queryCategory = async (route, categories, item, pNavs, pRouteNames) => {
  for(let i=0; i< categories.length; i++) {
    let category= categories[i]
    let selectable = (category.children == null || category.children.length == 0);
    let subRoute = {
      path: category.name,
      name: category.name,
      alwaysShow: true,
      meta: {
        title: category.title,
        noCache: false,
        navs: [...pNavs, category.title],
        routeNames: [...pRouteNames, category.name],
        isLeaf: selectable
      },
      children: []
    };
    // let data = [];
    subRoute.component = (resolve) => require([`@/app/${category.url}`], resolve)
    if (!selectable) {
      category.url = "public";
    } else {
      if (category.url == null || category.url == "") {
        category.url = "@/views/frame/components/blank.vue";
        subRoute.component = () => import(`@/views/frame/components/blank.vue`);
      }
      // data = routerService.getChildren(category.name);
    }
    if (category.parameters != null) {
      if (category.parameters.props != null) {
        subRoute.props = category.parameters.props;
      }
    }
    if (!selectable) {
      await queryCategory(subRoute.children, category.children, category, subRoute.meta.navs, subRoute.meta.routeNames);
    }
    route.push(subRoute);
    const res = await routerService.getChildren(category.name)
    res.data && res.data.length > 0 && res.data.map(item => {
      route.push(buildChildRoute(item, subRoute.path, subRoute.meta.navs, subRoute.meta.routeNames));
    })
  }
}

function buildChildRoute(item, path, navs, pRouteNames) {
  return {
    path: path + "/" + item.path,
    // component: () => import(`@/app/${item.url}`),
    component: (resolve) => require([`@/app/${item.url}`], resolve),
    name: item.name,
    alwaysShow: true,
    meta: {
      title: item.title, noCache: false, navs, routeNames: [...pRouteNames, item.name], isLeaf: true
    },
    props: (route) => {
      let sysProps = {};
      if (route.params != null && route.params.sysProps != null) {
        sysProps = { "sysProps": route.params.sysProps };
      } else {
        sysProps = { "sysProps": "" };
      }
      let props = item.props;
      if (props == null) {
        props = {};
      }
      let p = Object.assign(props, sysProps);
      return p;
    },
    hidden: true
  }
}
