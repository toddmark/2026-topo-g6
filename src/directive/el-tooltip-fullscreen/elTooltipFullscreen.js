// copied from https://github.com/ElemeFE/element/issues/17686

export default {
  bind(el, binding, vnode) {
    el.tooltipAppend = () => {
      // 如果当前没有开启全屏，不执行后续代码
      if (!document.fullscreenElement) return;

      // 获取当前挂载的目标dom，如果不存在那么挂载到全屏元素上
      const des = binding.value || document.fullscreenElement;

      setTimeout(() => {
        const popper = vnode.componentInstance?.$refs.popper;
        const popperNode = document.getElementById(popper.id);
        if (popper && !popperNode) {
          des.appendChild(popper);
        } else if (popperNode && !des.contains(popperNode)) {
          des.appendChild(popperNode);
        }
      }, 50);
    };

    el.removeEventListener("mouseenter", el.tooltipAppend);
    el.addEventListener("mouseenter", el.tooltipAppend);
  },
  unbind(el) {
    el.removeEventListener("mouseenter", el.tooltipAppend);
  },
};
