/**
 * 白名单绑定表格请求模块
 */
import ipManagementService from "@/api/monitor/ipManagementService";
import { getObject, getArray, getNumber } from "@/utils/index";

/**
 * 查询白名单绑定分页数据
 * @param {Object} params - 请求参数
 * @param {Object} params.config - 分页配置
 * @returns {Promise<Object>} 返回分页数据
 */
export const queryPage = async ({ config }) => {
  // 初始化返回结果对象
  const result = { success: false, res: null, page: [], total: 0, message: "" };

  try {
    const res = await ipManagementService.queryWhiteList(config);

    if (res.status === 200) {
      const data = getObject(res.data);

      result.success = true;
      result.page = getArray(data.rows);  // 设置分页数据
      result.total = getNumber(data.total);  // 设置总数
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};
