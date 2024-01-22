export const getTabDomInfo = () => {
  const dragWrapper = document.querySelector(".drag-wrapper");
  const tabItemContainers = document.querySelectorAll(
    ".drag-wrapper .tab-item-container"
  );
  const tabItemsTotalWidth = [].reduce.call(
    tabItemContainers,
    (totalWidth, item) => {
      totalWidth += item.offsetWidth;
      return totalWidth;
    },
    0
  );
  const tagsViewContainer = document.querySelector(".tags-view-container");
  const containerWidth = tagsViewContainer.offsetWidth;
  const ifScroll = tabItemsTotalWidth > containerWidth;

  return {
    ifScroll,
    dragWrapper,
    tabItemsTotalWidth,
    tagsViewContainer,
    containerWidth,
  };
};
