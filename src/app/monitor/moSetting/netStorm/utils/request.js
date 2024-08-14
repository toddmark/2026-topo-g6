import resourceService from "@/api/cmdb/resourceService.js";
import { getArray } from "@/utils/index";

export const queryPhysicalLink = async ({ vm, resourceIds = [] }) => {
  const model = {
    metaClass: "PhysicalLink",
    pageNum: 1,
    pageSize: 100000,
    filters: [
      vm.__newFilter({
        column: "fromId",
        comparison: "IN",
        params: resourceIds,
        condition: "OR",
      }),
      vm.__newFilter({
        column: "toId",
        comparison: "IN",
        params: resourceIds,
        condition: "AND",
      }),
    ],
    order: "",
    sort: {
      column: "updatedTime",
      order: "desc",
    },
  };
  const result = {
    list: [],
    res: null,
  };

  await resourceService
    .pageObject({ data: model })
    .then((res) => {
      if (res.status == 200) {
        result.list = getArray(res.data.rows);
      } else {
        this.$error("读取失败", res);
      }
    })
    .catch((err) => {
      this.$error("读取失败", err);
    });

  return result;
};
