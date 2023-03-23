const getters = {
  sidebar: state => state.app.sidebar,
  size: state => state.app.size,
  device: state => state.app.device,
  visitedViews: state => state.tagsView.visitedViews,
  cachedViews: state => state.tagsView.cachedViews,
  token: state => state.user.token,
  avatar: state => state.user.avatar,
  name: state => state.user.name,
  userInfo: state => state.user.userInfo,
  introduction: state => state.user.introduction,
  roles: state => state.user.roles,
  accountMap: state => state.user.accountMap,
  permissions: state => state.permission.permissions,
  errorLogs: state => state.errorLog.logs,
  categories: state => state.menu.categories,
  menus: state => state.menus.menus,
  childrenMenus: state => state.menus.childrenMenus,
  navs: state => state.menu.navs,
  menuItem: state => state.menu.menuItem,
  resourceInfo: state => state.resourceTree.resourceInfo,
  dictionaryInfo: state => state.dictionary.dictionaryInfo
}
export default getters
