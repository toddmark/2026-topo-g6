import store from "@/store";

// 错误消息常量
const MESSAGES = {
  INVALID_BINDING: "Invalid binding or vnode in permission directive",
  PERMISSION_CHECK_ERROR: "Error checking permission:",
  ELEMENT_REPLACE_ERROR: "Error replacing element in permission directive:",
};

/**
 * 清除组件实例
 * @param {VNode} vnode - 虚拟节点
 */
function clearComponents(vnode) {
  if (!vnode) return;

  if (vnode.componentInstance) {
    vnode.componentInstance.$destroy();
  } else if (Array.isArray(vnode.children)) {
    vnode.children.forEach((child) => clearComponents(child));
  }
}

/**
 * 检查权限
 * @param {HTMLElement} el - 指令绑定的元素
 * @param {Object} binding - 指令的绑定信息
 * @param {VNode} vnode - 虚拟节点
 * @returns {boolean} 是否有权限
 */
function checkPermission(el, binding, vnode) {
  if (!binding || !vnode) {
    process.env.NODE_ENV !== "production" &&
      console.warn(MESSAGES.INVALID_BINDING);
    return false;
  }

  const { value } = binding;
  const permissions = (store.getters && store.getters.permissions) || [];
  const isArray = Array.isArray(value);
  let hasPermission = false;

  try {
    if (isArray && value.length > 0) {
      hasPermission = value.some((perm) => permissions.includes(perm));
    } else if (!isArray) {
      hasPermission = Boolean(value);
    }
  } catch (error) {
    process.env.NODE_ENV !== "production" &&
      console.error(MESSAGES.PERMISSION_CHECK_ERROR, error);
    hasPermission = false;
  }

  if (!hasPermission) {
    handleNoPermission(el, vnode);
  }

  return hasPermission;
}

/**
 * 处理无权限情况
 * @param {HTMLElement} el - 指令绑定的元素
 * @param {VNode} vnode - 虚拟节点
 */
function handleNoPermission(el, vnode) {
  if (!el || !vnode) return;

  // 创建注释节点
  const comment = document.createComment("permission-removed");
  Object.defineProperty(comment, "setAttribute", {
    value: () => undefined,
    configurable: true,
  });

  // 更新vnode
  Object.assign(vnode, {
    elm: comment,
    text: " ",
    isComment: true,
    context: undefined,
    tag: undefined,
  });

  // 清理指令数据
  if (vnode.data) {
    vnode.data.directives = undefined;
  }

  // 清理组件
  clearComponents(vnode);

  // 安全地替换DOM节点
  try {
    const parentNode = el.parentNode;
    if (
      parentNode &&
      document.body.contains(parentNode) &&
      parentNode.contains(el)
    ) {
      parentNode.replaceChild(comment, el);
    }
  } catch (error) {
    console.error(MESSAGES.ELEMENT_REPLACE_ERROR, error);
  }
}

/**
 * 权限指令
 * @example
 * // 单个权限
 * <button v-permission="'add'">添加</button>
 *
 * // 多个权限（满足其一即可）
 * <button v-permission="['add', 'edit']">编辑</button>
 *
 * // 动态权限
 * <button v-permission="dynamicPermission">动态权限</button>
 */
export default {
  inserted(el, binding, vnode) {
    checkPermission(el, binding, vnode);
  },
  update(el, binding, vnode) {
    // 如果权限值有变化，重新检查
    if (binding.oldValue !== binding.value) {
      checkPermission(el, binding, vnode);
    }
  },
  unbind(el, binding, vnode) {
    // 组件卸载时清理
    if (vnode && vnode.componentInstance) {
      vnode.componentInstance.$destroy();
    }
  },
};
