export default {
  bind(el, binding, vnode) {
    el.tooltipAppend = () => {
      if (!document.fullscreenElement) return;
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

    el.removeEventListener('mouseenter', el.tooltipAppend);
    el.addEventListener('mouseenter', el.tooltipAppend);
  },
  unbind(el) {
    el.removeEventListener('mouseenter', el.tooltipAppend);
  },
};

