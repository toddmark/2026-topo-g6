import { isFloatImgById } from "../../../g6Assets/utils"

/**
 * 判断运行模式下图元是否可以被删除
 * @param {Object} model - 图元模型对象
 * @returns {boolean} 返回true表示可以删除，false表示不可删除
 */
export const runningModeDeleteItems = (model) => {
  let canDelete = false;
  // 浮动图层
  if (isFloatImgById(model.id)) {
    canDelete = true;
  }

  // 示意图元
  if (model.config?.isVirtualNode) {
    canDelete = true;
  }
  return canDelete;
}
