// 是否响应用户交互
export const shouldInteraction = () => {
  if (document.fullscreenElement) {
    return false;
  }
  return true;
};
