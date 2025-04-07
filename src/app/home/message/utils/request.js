import userService from "@/api/userService";
import resourceService from "@/api/cmdb/resourceService";
import { getArray } from "@/utils/index";

const peekResource = (resourceItems) => {
  let originResourceList = [];
  return resourceService
    .topoPeek(resourceItems)
    .then((res) => {
      if (res.status === 200) {
        originResourceList = getArray(res.data).map((item) => {
          const {
            id: resourceId,
            label,
            ip,
            manufacturer,
            model,
            metaClass,
          } = item;
          return { resourceId, label, ip, manufacturer, model, metaClass };
        });
      }

      return originResourceList;
    })
    .catch((err) => {
      console.error(err);
      return originResourceList;
    });
};

export const patchResourceInfo = async (rows) => {
  const resourceList = rows.map((item) => {
    return item.content;
  });

  const originResourceList = await peekResource(resourceList);
  const originResourceMap = originResourceList.reduce((map, reso) => {
    map.set(reso.resourceId, reso);
    return map;
  }, new Map());

  rows = rows.map((item) => {
    const { content } = item;
    const originResource = originResourceMap.get(content.resourceId);

    if (originResource) {
      const { label, manufacturer, model, metaClass } = originResource;
      item.content = {
        ...content,
        metaClass,
        manufacturer,
        model,
        resourceLabel: label,
      };
    }

    return item;
  });

  return rows;
};

export const clearAllMessage = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await userService.clearAllMessage(data);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
