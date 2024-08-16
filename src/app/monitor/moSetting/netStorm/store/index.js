// 引入vue
import Vue from "vue";

import { getArray, list2Map } from "@/utils/index";
import { findResource } from "../utils/storeUtil";

// 创建state对象，使用observable让state对象可响应
export const state = Vue.observable({
  resourceList: [],
  resourceLinks: [],
});

export const resourceMutations = {
  set(list = []) {
    state.resourceList = list;
  },
  add({ list }) {
    list.forEach((item) => {
      item.portList = getArray(item.portList);
      state.resourceList.push(item);
    });
  },
  delete({ list = [] }) {
    let deleteIdsMap = list2Map({ list, key: "resourceId" });

    // 倒序删除，使用splice方法触发vue更新
    for (let i = state.resourceList.length - 1; i > -1; i--) {
      const item = state.resourceList[i];
      if (deleteIdsMap.get(item.resourceId)) {
        state.resourceList.splice(i, 1);
      }
    }

    deleteIdsMap = null;
  },
  get({ resourceId }) {
    const resource = findResource(resourceId);
    return resource;
  },
};

export const portMutations = {
  set({ resourceId, list }) {
    const resource = findResource(resourceId);

    if (!resource) {
      return console.error("resource is not exist");
    }

    let originIndexMap = list2Map({
      list: resource.portList,
      key: "portIndex",
    });
    let currentIndexMap = list2Map({ list: list, key: "portIndex" });
    const deletedPortList = [];
    const addedPortList = [];

    list.forEach((port) => {
      const { portIndex } = port;
      const ifAdded = !originIndexMap.has(portIndex);

      if (ifAdded) {
        addedPortList.push(port);
      }
    });

    resource.portList.forEach((port) => {
      const { portIndex } = port;
      const ifDeleted = !currentIndexMap.has(portIndex);

      if (ifDeleted) {
        deletedPortList.push(port);
      }
    });

    portMutations.delete({ resourceId, list: deletedPortList });
    portMutations.add({ resourceId, list: addedPortList });
  },
  add({ resourceId, list }) {
    const resource = findResource(resourceId);

    if (!resource) {
      return console.error("resource is not exist");
    }

    list.forEach((item) => {
      resource.portList.push(item);
    });
  },
  delete({ resourceId, list = [] }) {
    const resource = findResource(resourceId);

    if (!resource) {
      return console.error("resource is not exist");
    }

    let deleteIndexMap = list2Map({ list, key: "portIndex" });

    // 倒序删除，使用splice方法触发vue更新
    for (let i = resource.portList.length - 1; i > -1; i--) {
      const item = resource.portList[i];
      if (deleteIndexMap.get(item.portIndex)) {
        resource.portList.splice(i, 1);
      }
    }

    deleteIndexMap = null;
  },
};

export const linkMutations = {
  set(list = []) {
    state.resourceLinks = list;
  },
  add({ list }) {
    list.forEach((item) => {
      state.resourceLinks.push(item);
    });
  },
};
