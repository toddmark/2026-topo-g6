export const validateCarouselTabs = ({ form, carouselTabs, roleTypes }) => {
  const { type } = form;
  let result = true;
  let message = "";

  if (type === "carousel") {
    result = carouselTabs.every((item) => item.value);
    message = "请填写轮播标签中的页面内容!";
    if (roleTypes.some(item => item !== 'custom')) {
      result = false;
      message = "限定角色不能选择轮播页面！"
    }
  }

  return {result, message};
};
