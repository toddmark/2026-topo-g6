/**
 * 单个白名单管理请求模块
 */
import ipManagementService from "@/api/monitor/ipManagementService";
import { getObject, getArray } from "@/utils/index";

/**
 * 根据ID查询白名单
 * @param {Object} args - 请求参数
 * @param {string|number} args.id - 访问范围ID
 * @param {Object} args.vm - Vue组件实例
 * @returns {Promise<Object>} 返回白名单数据
 */
export const queryWhiteListById = async (args = {}) => {
  const { id, vm } = args;
  // 初始化返回结果对象
  const result = { success: false, res: null, whiteList: [], message: "" };
  // 构建查询配置
  const config = {
    page: 1,
    pageSize: 999999,
    filters: [],
  };

  // 添加ID过滤条件
  const filters = [
    vm.__newFilter({
      column: "id",
      comparison: "EQ",  // 等于
      params: id,
    }),
  ];

  config.filters = vm.__andFilters(config.filters, filters);

  try {
    const res = await ipManagementService.queryIpAccessPage(config);

    if (res.status === 200) {
      const data = getObject(res.data);
      const rows = getArray(data.rows);
      const targetIpRangeData = getObject(rows[0]);
      const whiteList = getArray(targetIpRangeData.whiteList);

      result.success = true;
      result.whiteList = whiteList;  // 设置白名单数据
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err.message;
  }

  return result;
};

/**
 * 更新白名单
 * @param {Object} args - 请求参数
 * @param {string|number} args.id - 访问范围ID
 * @param {Array} args.whiteList - 白名单IP列表
 * @param {Object} args.vm - Vue组件实例
 * @returns {Promise<Object>} 返回更新结果
 */
export const updateWhiteList = async (args = {}) => {
  const { id, whiteList, vm } = args;
  // 初始化返回结果对象
  const result = { success: false, res: null, whiteList, message: "" };

  try {
    const res = await ipManagementService.updateWhiteList({ id, whiteList });

    if (res.status === 200) {
      result.success = true;

      // 查询更新后的白名单数据
      const { whiteList: updatedWhiteList } = await queryWhiteListById({
        id,
        vm,
      });

      if (updatedWhiteList.length > 0) {
        result.whiteList = updatedWhiteList;  // 设置更新后的白名单
      }
    }

    result.res = res;
    result.message = res.message;
  } catch (error) {
    result.message = error.message;
  }

  return result;
};
