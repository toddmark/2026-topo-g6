/**
 * IP访问范围表格请求模块
 */
import ipManagementService from "@/api/monitor/ipManagementService";
import { getObject, getArray, getNumber } from "@/utils/index";

/**
 * 查询IP访问范围分页数据
 * @param {Object} params - 请求参数
 * @param {Object} params.config - 分页配置
 * @returns {Promise<Object>} 返回分页数据
 */
export const queryPage = async ({ config }) => {
  // 初始化返回结果对象
  const result = { success: false, res: null, page: [], total: 0, message: "" };

  try {
    const res = await ipManagementService.queryIpAccessPage(config);

    if (res.status === 200) {
      const data = getObject(res.data);
      const rows = getArray(data.rows);

      // 处理白名单数据，将数组转换为逗号分隔的字符串
      rows.forEach((row) => {
        const whiteList = getArray(row.whiteList);
        row._whiteList = whiteList.map((item) => item).join(",");
      });

      result.success = true;
      result.page = rows;  // 设置分页数据
      result.total = getNumber(data.total);  // 设置总数
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

/**
 * 删除IP访问范围
 * @param {Object} args - 请求参数
 * @param {string} args.ids - 要删除的ID，多个用逗号分隔
 * @returns {Promise<Object>} 返回删除结果
 */
export const delAccess = async (args = {}) => {
  const { ids } = args;

  // 初始化返回结果对象
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await ipManagementService.deleteIpAccess(ids);

    if (res.status === 200) {
      result.success = true;
      result.data = res.data;  // 设置删除后的返回数据
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
