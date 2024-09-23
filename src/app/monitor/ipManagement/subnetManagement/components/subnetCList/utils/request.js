import { cloneDeep } from "lodash";
import ipManagementService from "@/api/monitor/ipManagementService.js";
import resourceService from "@/api/cmdb/resourceService";
import { getObject, getArray, getNumber } from "@/utils/index";

export const queryUpLinkTopology = (data, vDom) => {
  const result = { nodeList: [], linkList: [], res: null, message: "" };

  return ipManagementService
    .upLinkTopology(data)
    .then(async (res) => {
      if (res.status === 200) {
        const data = getObject(res.data);
        data.nodeList = getArray(data.nodeList);
        data.linkList = getArray(data.linkList);

        const { nodeList, linkList } = await queryTopoPeek(data, vDom);
        result.nodeList = nodeList;
        result.linkList = linkList;
      }

      result.res = res;
      result.message = res.message;

      return result;
    })
    .catch((err) => {
      console.error(err);
      result.message = err;
      return result;
    });
};

export const queryTopoPeek = (params, vDom) => {
  const nodeList = cloneDeep(getArray(params.nodeList));
  const linkList = cloneDeep(getArray(params.linkList));
  // 通过resourceId 查找对应的名称
  const nodesResource = nodeList.reduce((nodesResource, item) => {
    if (item.id) {
      nodesResource.push({ ...item, resourceId: item.id });
    }

    return nodesResource;
  }, []);

  const linksResource = linkList.reduce((linksResource, item) => {
    if (item.id) {
      linksResource.push({ ...item, resourceId: item.id });
    }

    return linksResource;
  }, []);

  return resourceService
    .topoPeek([...nodesResource, ...linksResource])
    .then((res) => {
      if (res.status === 200) {
        function rewriteObjectForLabelType(object, item) {
          const currentObj = object.find((obj) => obj.id === item.id);
          if (!currentObj) {
            return;
          }

          if (!currentObj.config) {
            currentObj.config = {};
          }

          // !要复写原 currentObj.config,不要产生新的
          currentObj.config.resourceInfo = {
            ...item,
          };

          if (item.workingState) {
            currentObj.workingState = item.workingState;
          }

          if (item.stpStatus) {
            currentObj.stpStatus = item.stpStatus;
          }

          // 如果是默认图片(非用户自定义)，则需要查询上级的图片资源是否更新
          if (item.icon) {
            currentObj.img = item.icon;
          }
        }

        let list = res.data;
        list = vDom.__washResourceIcon(list);

        const existedResourceIds = [];

        list.forEach((item) => {
          if (item.metaClass === "PhysicalLink") {
            rewriteObjectForLabelType(linkList, item);
          } else {
            rewriteObjectForLabelType(nodeList, item);
            existedResourceIds.push(item.id);
          }
        });

        // node补充信息
        nodeList.forEach((node) => {
          if (!node.config) {
            node.config = {
              resourceInfo: {
                ...node,
              },
            };
          }
        });

        return { nodeList, linkList };
      } else {
        throw new Error("queryTopoPeek status is not 200");
      }
    })
    .catch(() => {
      return { nodeList: [], linkList: [] };
    });
};

export const queryList = async (config) => {
  const result = {
    list: [],
    total: 0,
    res: null,
  };

  try {
    const res = await ipManagementService.querySubnetIp(config);

    if (res.status === 200) {
      const data = getObject(res.data);
      const rows = getArray(data.rows);
      const total = getNumber(data.total);

      result.list = rows;
      result.total = total;
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const exportResource = async ({ data }) => {
  const config = {
    pageNum: 1,
    pageSize: 100000,
    filters: [],
    order: "",
    sort: { column: "updatedTime", order: "desc" },
    ...data,
  };

  try {
    await ipManagementService.exportIp(config);
  } catch (err) {
    console.error(err);
  }
};

export const batchUpdate = async (data) => {
  data = getArray(data);
  const ipList = data.reduce((ipList, item) => {
    if (item._hasIpData) {
      const newItem = { ...item };
      delete newItem._hasIpData;
      ipList.push(newItem);
    }

    return ipList;
  }, []);

  const res = await ipManagementService.importIp(ipList);

  return res;
};
