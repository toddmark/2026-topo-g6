export const validateCarouselTabs = ({ form, carouselTabs }) => {
  const { type } = form;
  let result = true;

  if (type === "carousel") {
    result = carouselTabs.every((item) => item.value);
  }

  return result;
};
