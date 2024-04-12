import { removeEmoji } from "@/utils/index";

function handleInput(event) {
  const inputText = event.target.value;
  // 更新输入框的值，过滤掉 Emoji 表情
  event.target.value = removeEmoji(inputText);
}

export default {
  inserted(el) {
    el.addEventListener("input", handleInput);
  },
  update(el, binding, vnode) {
    el.addEventListener("input", handleInput);
  },
  unbind(el) {
    el.removeEventListener("input", handleInput);
  },
};
