// 引入vue
import Vue from "vue";

import { getArray, list2Map } from "@/utils/index";
import { findResource } from "../utils/storeUtil";

// 创建state对象，使用observable让state对象可响应
export const root = Vue.observable({});

// window.root = root;

export const rootMutaion = {
  init({ uuid }) {
    const state = {
      resourceList: [],
      resourceLinks: [],
    };
    root[uuid] = state;
  },
  destory({ uuid }) {
    root[uuid] = null;
    delete root[uuid];
  },
};

export const resourceMutations = {
  set({ uuid, list = [] }) {
    const state = root[uuid];
    state.resourceList = list;
  },
  add({ uuid, list }) {
    const state = root[uuid];

    list.forEach((item) => {
      item.portList = getArray(item.portList);
      state.resourceList.push(item);
    });
  },
  delete({ uuid, list = [] }) {
    const state = root[uuid];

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
  get({ uuid, resourceId }) {
    const resource = findResource({ uuid, resourceId });
    return resource;
  },
  sort({ uuid, sort }) {
    if (!sort) {
      return;
    }

    const { column, order } = sort;
    const state = root[uuid];
    state.resourceList.sort((a, b) => {
      if (order === "desc") {
        if (Number.isNaN(Number(b[column]))) {
          return (b[column] + "").localeCompare(a[column] + "");
        } else {
          return b[column] - a[column];
        }
      } else {
        if (Number.isNaN(Number(a[column]))) {
          return (a[column] + "").localeCompare(b[column] + "");
        } else {
          return a[column] - b[column];
        }
      }
    });
  },
};

export const portMutations = {
  set({ uuid, resourceId, list }) {
    const resource = findResource({ uuid, resourceId });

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

    portMutations.delete({ uuid, resourceId, list: deletedPortList });
    portMutations.add({ uuid, resourceId, list: addedPortList });
  },
  add({ uuid, resourceId, list }) {
    const resource = findResource({ uuid, resourceId });

    if (!resource) {
      return console.error("resource is not exist");
    }

    list.forEach((item) => {
      resource.portList.push(item);
    });
  },
  delete({ uuid, resourceId, list = [] }) {
    const resource = findResource({ uuid, resourceId });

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
  set({ uuid, list = [] }) {
    const state = root[uuid];
    state.resourceLinks = list;
  },
  add({ uuid, list }) {
    const state = root[uuid];
    list.forEach((item) => {
      state.resourceLinks.push(item);
    });
  },
};
