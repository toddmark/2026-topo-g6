const removeAria = (el) => {
  // 获取节点
  let ariaEls = el.querySelectorAll(".el-radio__original");
  ariaEls.forEach((item) => {
    item.removeAttribute("aria-hidden");
  });
};

export default {
  inserted: (el) => removeAria(el),
  update: (el) => removeAria(el),
};
