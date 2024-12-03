import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";
import resourceService from "@/api/cmdb/resourceService.js";
import { getArray } from "@/utils/index";

export const queryHosts = async () => {
  const result = { result: false, res: null, hosts: {} };
  const model = {
    ageNum: 1,
    pageSize: 100000,
    sort: {
      column: "updatedTime",
      order: "desc",
    },
    metaClass: "host",
  };

  try {
    const res = await resourceService.page(model);

    if (res.status == 200) {
      const hosts = getArray(res.data.rows);

      hosts.forEach((h) => {
        result.hosts[h.id] = {
          id: h.id,
          label: h.label,
          metaClass: h.metaClass,
        };
      });

      result.result = true;
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const queryTableConfig = async ({ vm, formName }) => {
  const result = { result: false, res: null, tableConfig: {} };

  try {
    const res = await formService.get(formName);

    if (res.status == 200) {
      const actions = [
        {
          name: "discovery",
          label: "设备管控",
          icon: "&#xe6e2;",
          permission: "monitor:monitorDevice:edit",
          act: vm.handleCtrlDevice,
        },
      ];
      const operation = {
        width: 55,
        actions,
      };
      const tableConfig = vm.__parseTableConfig(
        res.data.tableConfig,
        operation
      );

      tableConfig.columns.forEach((col) => {
        if (col.name === "workingState" || col.name === "hostId") {
          col.type = "template";
        }

        if (col.name === "label") {
          delete col.type;
        }
      });

      result.result = true;
      result.tableConfig = tableConfig;
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const queryPage = async ({ formName, model, metaClass }) => {
  const result = { result: false, res: null, page: [], total: 0, message: "" };

  try {
    const res = await formDataService.page(formName, model, metaClass);

    if (res.status === 200) {
      result.page = getArray(res.data?.rows);
      result.total = res.data.total;
    }

    result.result = res.status === 200;
    result.res = res;
    result.message = message;
  } catch (err) {
    result.message = err;
  }

  return result;
};
