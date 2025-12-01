/**
 * 全局白名单新增请求模块
 */
import ipManagementService from "@/api/monitor/ipManagementService";

/**
 * 批量添加IP到全局白名单
 * @param {Object} args - 请求参数
 * @param {Array} args.ipList - IP列表
 * @returns {Promise<Object>} 返回添加结果
 */
export const addIpAccessToAll = async (args = {}) => {
  const { ipList } = args;
  // 初始化返回结果对象
  const result = { success: false, res: null, message: "" };

  try {
    const res = await ipManagementService.addIpAccessToAll(ipList);

    if (res.status === 200) {
      result.success = true;  // 设置成功标记
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
