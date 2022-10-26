import menuService from './menuService.js';
import router from '../router';
import routerService from './routerService.js';
import mockMenu from "/mock/data/menu.json";
let homePage = '';
export default {
  async initRoute() {
    // let res = await menuService.queryMenu();
    let res = mockMenu;
    // .then(res => {
    if (res != null && res.status == 200) {
      let menu = res.data;
      
      localStorage.setItem("menu",JSON.stringify(menu));
      this.initMenu(menu);
    } else {
      this.$message.error("读取菜单失败：" + res.status + res.message);
    }
  },
  initMenu(categories) {
    let routes = [];
    categories.map((item, index) => {
      let selectable = (item.children == null || item.children.length == 0);
      let route = {
        path: "/" + item.name,
        component: () => import('@/views/layout/index.vue'),
        name: item.name,
        alwaysShow: true,
        meta: { title: item.label, noCache: false, selectable: selectable, url: item.url, myUrl: (item.type === 'url' || item.type === 'outUrl') && !item.url ? 'no' : 'yes' },
        children: []
      };

      routerService.getChildren(item.name).map(res => {
        route.children.push(buildChildRoute(res, route.path));
      });
      item.children && item.children.length && queryCategory(route.children, item.children, item);
      routes.push(route);
    });

    firstChild(routes)
    routes = [...routes, {
      path: '/',
      component: () => import('@/views/layout/index.vue'),
      redirect: homePage
    },
    {
      path: '/home',
      component: () => import('@/views/layout/index.vue'),
      redirect: homePage
    },
    {
      path: '/Home',
      component: () => import('@/views/layout/index.vue'),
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

const queryCategory = (route, categories, item) => {
  if (item && !item.children.length) {
    let subRouteParent = {
      path: `/${item.name}`,
      name: item.name,
      alwaysShow: true,
      meta: {
        title: item.label,
        noCache: false,
        selectable: true,
        myUrl: (item.type === 'url' || item.type === 'outUrl') && !item.url ? 'no' : 'yes',
      },
      children: []
    };

    subRouteParent.component = () => import(`@/app/${item.url}`);
    route.push(subRouteParent)
  }

  categories.forEach((category, index) => {
    let selectable = (category.children == null || category.children.length == 0);
    let subRoute = {
      path: category.name,
      name: category.name,
      alwaysShow: true,
      meta: {
        title: category.label,
        noCache: false,
        selectable: selectable,
        myUrl: (category.type === 'url' || category.type === 'outUrl') && !category.url ? 'no' : 'yes',
      },
      children: []
    };
    let data = [];
    subRoute.component = () => import(`@/app/${category.url}`);
    if (selectable == false) {
      category.url = "public";
    } else {
      if (category.url == null || category.url == "") {
        category.url = "blank.vue";
      }
      data = routerService.getChildren(category.name);
    }
    if (category.parameters != null) {
      if (category.parameters.props != null) {
        subRoute.props = category.parameters.props;
      }
    }
    if (category.children) {
      queryCategory(subRoute.children, category.children);
    }
    route.push(subRoute);
    data.map(res => {
      route.push(buildChildRoute(res, subRoute.path));
    })
  });
}

function buildChildRoute(item, path) {
  return {
    path: path + "/" + item.path,
    component: () => import(`@/app/${item.url}`),
    name: item.name,
    alwaysShow: true,
    meta: {
      title: item.meta.title, noCache: false, tabMode: 3, myUrl: (item.type === 'url' || item.type === 'outUrl') && !item.url ? 'no' : 'yes',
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
