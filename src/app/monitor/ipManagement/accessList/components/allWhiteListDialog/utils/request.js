/**
 * 全局白名单请求模块
 */
import ipManagementService from "@/api/monitor/ipManagementService";
import { getArray, getObject, getNumber } from "@/utils/index";

/**
 * 查询全局白名单分页数据
 * @param {Object} args - 请求参数
 * @param {Object} args.config - 分页配置
 * @returns {Promise<Object>} 返回分页数据
 */
export const queryPage = async (args = {}) => {
  const { config } = args;
  // 初始化返回结果对象
  const result = {
    success: false,
    res: null,
    page: [],
    total: 0,
    message: "",
  };

  try {
    const res = await ipManagementService.pageIpAccessList(config);

    if (res.status === 200) {
      const resData = getObject(res.data);
      const rows = getArray(resData.rows);

      result.success = true;
      result.page = rows.map((ip) => ({ ip }));  // 将IP字符串转换为对象格式
      result.total = getNumber(resData.total);
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

/**
 * 从全局白名单中删除IP
 * @param {Object} args - 请求参数
 * @param {Array} args.ids - 要删除的IP列表
 * @returns {Promise<Object>} 返回删除结果
 */
export const deleteIpAccessToAll = async (args = {}) => {
  const { ids } = args;
  // 初始化返回结果对象
  const result = {
    success: false,
    res: null,
    data: null,
    message: "",
  };

  try {
    const res = await ipManagementService.deleteIpAccessToAll(ids);

    if (res.status == 200) {
      result.success = true;
      result.data = getObject(res.data);  // 设置删除后的返回数据
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.success = false;
    result.message = err.message;
  }

  return result;
};
