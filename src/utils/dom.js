export const hasClassInAncestors = ({ element, className }) => {
  // 循环遍历元素及其祖先元素
  while (element) {
    // 如果当前元素包含指定的类名，返回 true
    if (element.classList && element.classList.contains(className)) {
      return true;
    }
    // 移动到父元素
    element = element.parentElement;
  }
  // 如果遍历到根元素都没有找到，返回 false
  return false;
};
