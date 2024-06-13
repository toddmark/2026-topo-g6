import configBackupResourceService from "@/api/operation/configBackupResourceService";
import resourceService from "@/api/cmdb/resourceService";
import { getObject, getArray } from "@/utils/index";

const peekResource = (resourceItems) => {
  let originResourceList = [];
  return resourceService
    .topoPeek(resourceItems)
    .then((res) => {
      if (res.status === 200) {
        originResourceList = getArray(res.data).map((item) => {
          const { id: resourceId, label, ip, manufacturer, model } = item;
          return { resourceId, label, ip, manufacturer, model };
        });
      }

      return originResourceList;
    })
    .catch((err) => {
      console.error(err);
      return originResourceList;
    });
};

export const getMonitor = () => {
  return configBackupResourceService.getMonitor().then(async (res) => {
    const data = getObject(res.data);
    let params = [];

    if (res.status === 200) {
      const paramsMap = getObject(data.paramsMap);
      const resourceItems = Object.keys(paramsMap).map((resourceId) => ({
        resourceId,
      }));
      const originResourceList = await peekResource(resourceItems);
      params = originResourceList.map((item) => {
        item.compareType = paramsMap[item.resourceId];
        return item;
      });
    }

    data.params = params;

    return data;
  });
};
