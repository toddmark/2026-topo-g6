import store from "@/store";

function checkPermission(el, binding, vnode) {
  // if (
  //   window.location.href.includes("nop=true") &&
  //   window.location.href.includes("localhost")
  // ) {
  //   return true;
  // }

  const { value } = binding;
  const permissions = store.getters && store.getters.permissions;

  if (value && value instanceof Array) {
    if (value.length > 0) {
      const targetPermissions = value;

      const hasPermission = permissions.some((perm) => {
        return targetPermissions.includes(perm);
      });

      if (!hasPermission) {
        // 创建一个注释元素
        const comment = document.createComment(" ");
        // 设置value值
        Object.defineProperty(comment, "setAttribute", {
          value: () => undefined,
        });
        // 用注释节点替换 当前页面元素
        vnode.elm = comment;
        // 下面作为初始化操作 赋值为空
        vnode.text = "";
        vnode.isComment = true;
        vnode.context = undefined;
        vnode.tag = undefined;
        vnode.data.directives = undefined;

        // 判断当前元素是否是组件  如果是组件的话也替换成 注释元素
        if (vnode.componentInstance) {
          vnode.componentInstance.$el = comment;
        }

        // 判断当前元素是否是文档节点或者是文档碎片节点
        if (el.parentNode) {
          // 从 DOM 树中删除 node 节点，除非它已经被删除了。
          el.parentNode.replaceChild(comment, el);
        }
      }
    }
  } else {
    throw new Error(`need permissions! Like v-permission="['admin','editor']"`);
  }
}

export default {
  inserted(el, binding, vnode) {
    checkPermission(el, binding, vnode);
  },
  update(el, binding, vnode) {
    checkPermission(el, binding, vnode);
  },
};
