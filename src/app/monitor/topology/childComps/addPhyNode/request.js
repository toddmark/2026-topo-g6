import formService from "@/api/form/formService.js";
import { getObject } from "@/utils/index";
import { getDefaultTableConfig } from "./utils";

export const queryTableConfig = async (args = {}) => {
  const { formName = "perf_default" } = args;
  const result = { success: false, res: null, tableConfig: null, message: "" };

  try {
    const res = await formService.get(formName);

    if (res.status == 200) {
      const resData = getObject(res.data);
      result.success = true;
      result.res = res;
      result.tableConfig = getObject(
        resData.tableConfig,
        getDefaultTableConfig()
      );

      result.tableConfig.height = 600;
      result.tableConfig.selectMode = "multi";

      result.tableConfig.columns.forEach((col) => {
        if (col.name === "monitorState" || col.name === "workingState") {
          col.type = "template";
        }

        const parameters = getObject(col.parameters);

        if (parameters.enum) {
          col.enum = parameters.enum;
        }
      });
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = "加载表单失败";
  }

  return result;
};
