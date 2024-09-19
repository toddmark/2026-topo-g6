import dictionaryService from './systemSetting/dictionary/dictionaryService.js';
import metaService from './cmdb/metaService.js';
import assetService from "@/api/cmdb/assetService";
import userService from "@/api/userService.js";
import settingService from "@/api/monitor/settingService.js";
import orgService from '@/api/systemSetting/org/orgService';
import store from "@/store/index.js";
import { getArray } from "@/utils/index";
import { levelOrderTraversal } from "@/utils/tree.js";

const init = () => {
  loadStorm();
  return new Promise((resolve, reject) => {
    Promise.all(
      [
        loadDictionary(),
        loadResourceMeta(),
        loadComponentMeta(),
        loadAssetMeta(),
        loadOrganization(),
      ],
      loadAllUserInfo(),
      loadMM(),
    )
      .then((res) => {
        resolve(res);
      })
      .catch((err) => {
        reject(err);
      });
  });
};

const loadDictionary = () => {
  return new Promise((resolve, reject) => {
    dictionaryService.page({ pageSize: 100000 }).then(res => {
      if (res.status == 200) {
        const dicObj = {}
        res.data.rows.forEach(dic => {
          dicObj[dic.name] = dic;
        })
        store.dispatch('dictionary/initCache', dicObj);
        resolve(true);
      } else {
        reject(res.message);
      }
    }).catch(err => {
      reject(err);
    })
  });
}

const loadResourceMeta = () => {
  return new Promise((resolve, reject) => {
    metaService.getResourceTree().then(res => {
      if (res.status == 200) {
        let tree = res.data;
        store.dispatch('meta/cacheResourceTree', tree);
        let map = {};
        walkResource(tree.children, map);
        map[tree.name] = tree;
        store.dispatch('meta/cacheResource', map);
        resolve(true);
      } else {
        reject(res.message);
      }
    }).catch(err => {
      reject(err);
    });
  });
}

const loadAssetMeta = () => {
  return new Promise((resolve, reject) => {
    assetService.getAssetTree().then(res => {
      if (res.status == 200) {
        let tree = res.data;
        store.dispatch('meta/cacheAssetTree', tree);
        let map = {};
        walkResource(tree.children, map);
        map[tree.name] = tree;
        store.dispatch('meta/cacheAsset', map);
        resolve(true);
      } else {
        reject(res.message);
      }
    }).catch(err => {
      reject(err);
    });
  });
}

const walkResource = (arr, map) => {
  arr.forEach(item => {
    map[item.name] = item;
    if (item.children) {
      walkResource(item.children, map);
    }
  })
}

const loadComponentMeta = () => {
  return new Promise((resolve, reject) => {
    metaService.page("component", { pageSize: 100000 }).then(res => {
      if (res.status == 200) {
        let components = res.data.rows;
        let map = {};
        for (let comp of components) {
          map[comp.name] = comp;
        }
        store.dispatch('meta/cacheComponent', map);
        resolve(true);
      } else {
        reject(res.message);
      }
    }).catch(err => {
      reject(err);
    });
  });
}

const loadStorm = () => {
  settingService.get("storm").then(res => {
    if (res.status == 200 && res.data != null && res.data != "") {
      localStorage.setItem("storm", res.data);
    } else {
    }
  }).catch(err => {
  });
}

const loadMM = () => {
  return new Promise((resolve, reject) => {
    metaService.getAllMM().then(res => {
      if (res.status == 200) {
        let data = res.data;
        let map = {};
        for (let row of data) {
          map[row.manufacturer + "(-*-)" + row.name] = row;
        }
        store.dispatch('meta/cacheMM', map);
      } else {
        reject(res.message);
      }
    }).catch(err => {
      reject(err);
    });
  });
}

const loadAllUserInfo = () => {
  return new Promise((resolve, reject) => {
    userService.queryAllUserInfo().then(res => {
      if (res.status == 200) {
        let rows = res.data;
        let map = {};
        for (let row of rows) {
          map[row.accountName] = row;
        }
        store.dispatch('user/setAccountsCache', map);
        resolve(true);
      } else {
        reject(res.message);
      }
    }).catch(err => {
      reject(err);
    });
  });
}

const loadOrganization = () => {
  return new Promise((resolve, reject) => {
    orgService
      .queryOrgTree()
      .then((res) => {
        if (res.status == 200) {
          const treeData = levelOrderTraversal({
            root: res.data,
            cb: ({ node, level }) => {
              node.level = level;
              const children = getArray(node.children);

              if (children.length === 0) {
                delete node.children;
              }
            },
          });
          store.dispatch("organization/setOrganizationTree", treeData);
          resolve(true);
        } else {
          reject(res.message);
        }
      })
      .catch((err) => {
        reject(err);
      });
  });
};

export default {
  init,
  loadDictionary,
  loadResourceMeta,
  loadComponentMeta,
  loadAssetMeta,
  loadAllUserInfo,
  loadMM,
  loadOrganization,
}
