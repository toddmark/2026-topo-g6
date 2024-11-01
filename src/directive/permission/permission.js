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
  const ifArray = value && value instanceof Array;
  let hasPermission = false;

  if (ifArray) {
    const targetPermissions = value;
    hasPermission = permissions.some((perm) => {
      return targetPermissions.includes(perm);
    });
  } else {
    hasPermission = Boolean(value);
  }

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

    // 清除组件
    clearComponents(vnode);

    try {
      const parentNode = el.parentNode;
      // 判断当前元素是否是文档节点或者是文档碎片节点
      // ps：由于 NMS2-5184: 操作海斯科设备管控时，较大概率console报错，出现第四个报错后，界面卡死
      // 添加 parentNode.contains(el) 判断
      if (parentNode && parentNode.contains(el)) {
        // 从 DOM 树中删除 node 节点，除非它已经被删除了。
        parentNode.replaceChild(comment, el);
      }
    } catch(err) {
      console.error(err);
    }
  }
}

function clearComponents(vnode){
  if(vnode.componentInstance){
    vnode.componentInstance.$destroy();
  }else if(vnode.children && vnode.children.length){
    vnode.children.forEach(child=>clearComponents(child));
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
