import store from "@/store/index.js";

function keepSizeOnLowResolution(el, binding, vnode) {
  const { lowResolution, zoom } = store.state.app;

  // 如果不是低分辨率，就返回
  if (!lowResolution) return;

  el.style.transform = `scale(${1 / zoom})`;
  el.style.transformOrigin = "left top";
}

export default {
  bind(el, binding, vnode) {
    keepSizeOnLowResolution(el, binding, vnode);
  },
  update(el, binding, vnode) {
    keepSizeOnLowResolution(el, binding, vnode);
  },
};
