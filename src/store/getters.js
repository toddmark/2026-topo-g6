import { getObject, getString } from "@/utils/index";

const getters = {
  sidebar: state => state.app.sidebar,
  size: state => state.app.size,
  device: state => state.app.device,
  theme: state => state.app.theme,
  dialog: state => state.app.dialog,
  isInIframe: state => state.app.isInIframe,
  visitedViews: state => state.tagsView.visitedViews,
  cachedViews: state => state.tagsView.cachedViews,
  token: state => state.user.token,
  avatar: (state, getters) => {
    const { accountsCache, name } = getters;
    const accountInCache = getObject(accountsCache[name]);
    const avatar = getString(accountInCache.avatar);
    return avatar;
  },
  name: state => state.user.name,
  userInfo: state => state.user.userInfo,
  accountsCache: state => state.user.accountsCache,
  introduction: state => state.user.introduction,
  roles: state => state.user.roles,
  accountMap: state => state.user.accountMap,
  hasUnreadMessage: state => state.user.messageCount > 0,
  permissions: state => state.permission.permissions,
  errorLogs: state => state.errorLog.logs,
  categories: state => state.menu.categories,
  menus: state => state.menus.menus,
  homeMenuName: state => state.menu.homeMenu.name,
  showLeftMenu: state => state.menu.showLeftMenu,
  leftMenuSwitch: state => state.menu.leftMenuSwitch,
  childrenMenus: state => state.menus.childrenMenus,
  navs: state => state.menu.navs,
  menuItem: state => state.menu.menuItem,
  resourceTree: state => state.meta.tree,
  resourceMeta: state => state.meta.resource,
  componentMeta: state => state.meta.component,
  assetMeta: state => state.meta.asset,
  dictionaryInfo: state => state.dictionary.dictionaryInfo,
  organizationTree: state => state.organization.organizationTree,
  mmInfo: state => state.meta.mmInfo
}
export default getters
