import resourceService from "@/api/cmdb/resourceService.js";
import { getArray, getObject } from "@/utils/index";

const topoPeek = async (params = {}) => {
  const { resourceItems } = params;
  let originResourceList = [];

  return resourceService
    .topoPeek(resourceItems)
    .then((res) => {
      if (res.status === 200) {
        originResourceList = getArray(res.data);
      }

      return originResourceList;
    })
    .catch((err) => {
      console.error(err);
      return originResourceList;
    });
};

export const getResourceLinkById = (params = {}) => {
  const { id, vm } = params;
  let list = [];

  return resourceService
    .getResourceLinkById(id)
    .then((res) => {
      if (res.status === 200) {
        const data = getObject(res.data);
        const deleteList = getArray(data.delete).map((item) => {
          item._type = "delete";
          return item;
        });
        const insertList = getArray(data.insert).map((item) => {
          item._type = "insert";
          return item;
        });
        const updateList = getArray(data.update).map((item) => {
          item._type = "update";
          return item;
        });

        list = [...deleteList, ...insertList, ...updateList];
      } else {
        vm.$errorTip(res.message);
      }

      return list;
    })
    .catch((err) => {
      console.error(err);
      return list;
    });
};

const resourceIdKeys = [
  {
    resourceIdKey: "toId",
    resourceLabelKey: "_toResourceLabel",
  },
  {
    resourceIdKey: "fromId",
    resourceLabelKey: "_fromResourceLabel",
  },
];

export const queryList = async (params) => {
  const { vm } = params;
  let linkList = await getResourceLinkById(params);
  const resourceItems = linkList.reduce((resourceItems, item) => {
    resourceIdKeys.forEach(({ resourceIdKey }) => {
      if (vm.__isNotEmpty(item[resourceIdKey])) {
        resourceItems.push({ resourceId: item[resourceIdKey] });
      }
    });
    return resourceItems;
  }, []);
  const originResourceList = await topoPeek({ resourceItems });
  const originResourceMap = originResourceList.reduce((map, reso) => {
    map.set(reso.id, reso);
    return map;
  }, new Map());

  linkList = linkList.map((item) => {
    resourceIdKeys.forEach(({ resourceIdKey, resourceLabelKey }) => {
      const originResource = originResourceMap.get(item[resourceIdKey]);

      if (originResource) {
        const { label } = originResource;
        item[resourceLabelKey] = label;
      }
    });

    return item;
  });

  return linkList;
};
