import menuService from './menuService.js';
import router from '../router';
import routerService from './routerService.js';
let homePage = '';
export default {
  async init() {
    let res = await menuService.queryMenu();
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
      let route = {
        path: "/" + item.name,
        component: () => import('@/views/frame/index.vue'),
        name: item.name,
        title: item.title,
        alwaysShow: true,
        meta: { title: item.label, noCache: false, url: item.url, navs: [item.title]},
        children: []
      };

      // routerService.getChildren(item.name).map(res => {
      //   route.children.push(buildChildRoute(res, route.path));
      // });
      item.children && item.children.length && queryCategory(route.children, item.children, route.meta.navs, route.path);
      routes.push(route);
    });

    firstChild(routes)
    const extendsRoutes = [...routes, {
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
    router.addRoutes(extendsRoutes);

    var infoStr = JSON.stringify(routes);

    localStorage.setItem("route_info", infoStr);
  }
}

const firstChild = (routes) => {
  // if (!homePage) {
  //   homePage = routes[0].path
  // } else {
  //   homePage += '/' + routes[0].path
  // }
  if (routes[0].children && routes[0].children.length) {
    // firstChild(routes[0].children)
    homePage = routes[0].children[0].path
  } else {
    homePage = routes[0].path
  }
}

const getFirstPage = (route) => {
  if(!route.children || route.children.length == 0) {
    return route.url
  } else {
    return getFirstPage(route.children[0])
  }
}

const queryCategory = (route, categories, navs, parentPath) => {

  categories.forEach((category, index) => {
    let isLeaf = (!category.children || category.children.length == 0);
    let subRoute
    if (isLeaf) {
      subRoute = {
        path: parentPath + '/' + category.name,
        component: resolve => require([`@/app/${category.url}`], resolve),
        name: category.name,
        title: category.title,
        alwaysShow: true,
        meta: {
          title: category.title,
          noCache: false,
          navs: [...navs, category.title]
        },
        children: []
      };
    } else {
      const firstPageUrl = getFirstPage(category)
      subRoute = {
        path: parentPath + '/' + category.name,
        component: () => import('@/app/common/index.vue'),
        name: category.name,
        title: category.title,
        alwaysShow: true,
        meta: {
          title: category.title,
          noCache: false,
          navs: [...navs, category.title]
        },
        children: [
          {
            path: parentPath + '/' + category.name, 
            component: resolve => require([`@/app/${firstPageUrl}`], resolve),
            name: `blank_${category.name}`, 
            title: category.title,
            meta: {
              title: category.title,
              noCache: false,
              navs: [...navs, category.title]
            },
          }
        ]
      };
    }

    if (category.parameters != null) {
      if (category.parameters.props != null) {
        subRoute.props = category.parameters.props;
      }
    }
    if (!isLeaf) {
      queryCategory(subRoute.children, category.children, subRoute.meta.navs, subRoute.path);
    }
    route.push(subRoute);
  });
}

function buildChildRoute(item, path) {
  return {
    path: path + "/" + item.path,
    component: () => import(`@/app/${item.url}`),
    name: item.name,
    alwaysShow: true,
    meta: {
      title: item.meta.title, noCache: false, tabMode: 3,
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
