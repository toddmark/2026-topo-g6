import { getSubTitle } from "../utils/tagsView";
import { groupViews } from "../utils/constant";


const tagsView = {
  namespaced: true,
  state: {
    visitedViews: [],
    cachedViews: [],
    groupMap: {},
    visitedViewsGroup: [],
    refreshPath: null,
    tagViewLoading: false,
  },
  mutations: {
    ADD_VISITED_VIEW: (state, view) => {
      if (state.visitedViews.some(v => v.path === view.path)) {
        return
      }
      const title = view.title || 'NO-NAME';
      const newTag = Object.assign({}, view, { title, subTitle: "" });
      state.visitedViews.push(newTag);

      groupViews.forEach(item => {
        const ifNeedGroup = view.path.includes(item);
        if (ifNeedGroup) {
          state.tagViewLoading = true;
          // 防止其他异常导致标签页不能用
          setTimeout(() => {
            state.tagViewLoading = false;
          }, 1000)
          if (!state.groupMap[item]) {
            state.groupMap[item] = [{
              title: newTag.title,
              subTitle: newTag.subTitle,
              path: newTag.path,
              fullPath: newTag.fullPath,
              name: newTag.name,
            }]
          } else {
            const isExist = state.groupMap[item].find(item => item.path === newTag.path);
            if (!isExist) {
              state.groupMap[item].push({
                title: newTag.title,
                subTitle: newTag.subTitle,
                path: newTag.path,
                fullPath: newTag.fullPath,
                name: newTag.name,
              });
            }
            // 找出不在分组map的view，或者在分组map但长度为1的，因为长度为1时，不需要分组
            state.visitedViews = state.visitedViews.filter(
              (tagItem) =>
                !tagItem.path.includes(item) ||
                state.groupMap[item].length === 1
            );
          }
        }
      })


      // if(state.visitedViews.length === 0){
      //   state.visitedViews.push(Object.assign({}, view, {title: view.meta.title || 'NO-NAME'}))
      // }else{
      //   if(view.meta.index || view.meta.index===0){
      //     view.title = view.meta.title
      //   }else {
      //     state.visitedViews.push(Object.assign({}, view, {title: view.meta.title || 'NO-NAME'}))
      //   }
      // }
    },
    ADD_CACHED_VIEW: (state, view) => {
      if (state.cachedViews.includes(view.name)) {
        return
      }
      state.cachedViews.push(view.name)
      // if(view.meta.index){
      // }else{
      //   if (!view.meta.noCache) {
      //     state.cachedViews.push(view.name)
      //   }
      // }
    },
    DEL_VISITED_VIEW: (state, view) => {
      for (const [i, v] of state.visitedViews.entries()) {
        if (v.path === view.path) {
          state.visitedViews.splice(i, 1)
          break
        }
      }
    },
    DEL_CACHED_VIEW: (state, view) => {
      for (const [i, v] of state.cachedViews.entries()) {
        if (v === view.name) {
          state.cachedViews.splice(i, 1)
          break
        }
      }
    },
    DEL_OTHERS_VISITED_VIEWS: (state, view) => {
      // for (const [i, v] of state.visitedViews.entries()) {
      //   if (v.path === view.path) {
      //     break
      //   }
      // }
      state.visitedViews = state.visitedViews.filter(v => {
        return v.path === view.path
      })
    },
    DEL_OTHERS_CACHED_VIEWS: (state, view) => {
      // for (const i of state.cachedViews) {
      //   if (i === view.name) {
      //     const index = state.cachedViews.indexOf(i)
      //     state.cachedViews = state.cachedViews.slice(index, index + 1)
      //     break
      //   }
      // }
      const index = state.cachedViews.indexOf(view.name)
      if (index > -1) {
        state.cachedViews = state.cachedViews.slice(index, index + 1)
      } else {
        // if index = -1, there is no cached tags
        state.cachedViews = []
      }
    },
    DEL_ALL_VISITED_VIEWS: state => {
      state.visitedViews = []
    },
    DEL_ALL_CACHED_VIEWS: state => {
      state.cachedViews = []
    },
    UPDATE_VISITED_VIEW: (state, view) => {
      console.log(`☢️ ~ state, view:`, state, view)
      // 更新分组折叠里的tagView
      const entriesViews = Object.entries(state.groupMap);

      if (state.refreshPath) {
        const { groupType, path, index } = state.refreshPath;
        for (let pathKey in state.groupMap) {
          // refreshPath 入参在 src\views\frame\components\TagsView\index.vue
          if (pathKey === groupType) {
            const newRefreshIndex = state.groupMap[pathKey].findIndex(item => item.path === path);
            // 1. 先从新路由中挑出刷新的路由，踢出来
            const refreshTag = state.groupMap[pathKey].splice(newRefreshIndex, 1);
            // 2. 然后再加入原来的位置
            state.groupMap[pathKey].splice(index, 0, refreshTag[0]);
          }
        }
      }

      if (entriesViews.length > 0) {
        for (let [path, views] of entriesViews) {
          if (view.path.includes(path)) {
            const currentView = views?.find(visitedView => {
              return visitedView.path === view.path
            })
            if (currentView) {
              const subTitle = getSubTitle({ view });
              Object.assign(currentView, view, { subTitle });
              state.tagViewLoading = false;
              state.visitedViewsGroup = Object.entries(state.groupMap);

              // 需要查找当前views的 subtitle 是否重复，如果重复，那么修改subtitle 的值为资源名称
              // 统计每个subtitle出现的次数
              const subTitleMap = {};
              views.forEach(viewItem => {
                if (viewItem.subTitle) {
                  subTitleMap[viewItem.subTitle] = (subTitleMap[viewItem.subTitle] || 0) + 1;
                }
              });

              // 遍历所有具有重复subtitle的view，将其subtitle修改为resourceinfo
              views.forEach(viewItem => {
                if (viewItem.subTitle && subTitleMap[viewItem.subTitle] > 1) {
                  if (
                    viewItem.resourceInfo &&
                    viewItem.resourceInfo !== viewItem.subTitle
                  ) {
                    viewItem.subTitle = viewItem.resourceInfo.label;
                  }
                }
              });
            }
          }
        }
      }

      state.refreshPath = null;

      const updatingView = state.visitedViews.find((visitedView) => {
        return visitedView.path === view.path;
      });

      if (!updatingView) return;

      const subTitle = getSubTitle({ view });
      Object.assign(updatingView, view, { subTitle });
    },
    REFRESH_SELECTED_TAG: (state, view) => {
      state.visitedViews.forEach((element, index) => {
        if (element.path === view.path) {
          localStorage.setItem('visitedViewsIndex', index);
          localStorage.setItem('viewItem', element);
        }
      });
    },
    CHANGE_LOCAL_TAG: (state, view) => {
      state.visitedViews.forEach((element, index) => {
        if (element.path === view.path) {
          localStorage.setItem('visitedViewsIndex', index)
        }
      });
    },
    REPLACE_VISITED_VIEW: (state, views) => {
      try {
        state.visitedViews.splice(0, state.visitedViews.length)
        views.forEach(view => {
          state.visitedViews.push(
            Object.assign({}, view, {
              title: view.meta.title || 'NO-NAME'
            })
          )
        })
      } catch (err) {
        console.error(err);
      }
    },

    REMOVE_GROUP: (state, payload) => {
      delete state.groupMap[payload];
      state.visitedViewsGroup = state.visitedViewsGroup.filter(item => item[0] !== payload);
    },

    CLEAR_GROUP: (state, payload) => {
      // state.groupMap = {};
      // state.visitedViewsGroup = [];
    },

    REMOVE_GROUP_ROUTE: (state, payload) => {
      const pathKey = groupViews.filter(item => payload.includes(item));
      if (pathKey.length > 0) {
        // need delete pathkey in groupMap and visitedViewsGroup
        const deleteKey = pathKey[0];
        state.groupMap[deleteKey] = state.groupMap[deleteKey]?.filter(item => item.path !== payload);
        state.visitedViewsGroup.forEach((item, index) => {
          const path = item[0];
          const arr = item[1];
          if (path === deleteKey) {
            state.visitedViewsGroup[index][1] = arr.filter(item => item.path !== payload);
            // 当且仅当
            if (state.visitedViewsGroup[index][1].length === 1) {
              state.visitedViews.push(state.visitedViewsGroup[index][1][0])
            }
          }
        })
      }
    }


  },
  actions: {
    addView({ dispatch }, view) {
      dispatch('addVisitedView', view)
      dispatch('addCachedView', view)
    },
    addVisitedView({ commit }, view) {
      commit('ADD_VISITED_VIEW', view)
    },
    addCachedView({ commit }, view) {
      commit('ADD_CACHED_VIEW', view)
    },

    delView({ dispatch, state }, view) {
      return new Promise(resolve => {
        dispatch('delVisitedView', view)
        dispatch('delCachedView', view)
        resolve({
          visitedViews: [...state.visitedViews],
          cachedViews: [...state.cachedViews]
        })
      })
    },
    delVisitedView({ commit, state }, view) {
      return new Promise(resolve => {
        commit('DEL_VISITED_VIEW', view)
        resolve([...state.visitedViews])
      })
    },
    delCachedView({ commit, state }, view) {
      return new Promise(resolve => {
        commit('DEL_CACHED_VIEW', view)
        resolve([...state.cachedViews])
      })
    },

    delOthersViews({ dispatch, state }, view) {
      return new Promise(resolve => {
        dispatch('delOthersVisitedViews', view)
        dispatch('delOthersCachedViews', view)
        resolve({
          visitedViews: [...state.visitedViews],
          cachedViews: [...state.cachedViews]
        })
      })
    },
    delOthersVisitedViews({ commit, state }, view) {
      return new Promise(resolve => {
        commit('DEL_OTHERS_VISITED_VIEWS', view)
        resolve([...state.visitedViews])
      })
    },
    delOthersCachedViews({ commit, state }, view) {
      return new Promise(resolve => {
        commit('DEL_OTHERS_CACHED_VIEWS', view)
        resolve([...state.cachedViews])
      })
    },

    delAllViews({ dispatch, state }, view) {
      return new Promise(resolve => {
        dispatch('delAllVisitedViews', view)
        dispatch('delAllCachedViews', view)
        resolve({
          visitedViews: [...state.visitedViews],
          cachedViews: [...state.cachedViews]
        })
      })
    },
    delAllVisitedViews({ commit, state }) {
      return new Promise(resolve => {
        commit('DEL_ALL_VISITED_VIEWS')
        resolve([...state.visitedViews])
      })
    },
    delAllCachedViews({ commit, state }) {
      return new Promise(resolve => {
        commit('DEL_ALL_CACHED_VIEWS')
        resolve([...state.cachedViews])
      })
    },

    updateVisitedView({ commit }, view) {
      commit('UPDATE_VISITED_VIEW', view)
    },

    refreshSelectedTag({ commit }, view) {
      commit('REFRESH_SELECTED_TAG', view)
    },

    changeLocalTag({ commit }, view) {
      commit('CHANGE_LOCAL_TAG', view)
    },

    replaceView({ commit }, views) {
      commit('REPLACE_VISITED_VIEW', views)
    },

    removeGroup({ commit }, payload) {
      commit('REMOVE_GROUP', payload)
    },

    clearGroup({ commit }, payload) {
      commit('CLEAR_GROUP', payload)
    },
    removeGroupRoute({ commit }, payload) {
      commit("REMOVE_GROUP_ROUTE", payload)
    }
  }
}

export default tagsView
