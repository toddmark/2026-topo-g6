export const getSubTitle = ({ view }) => {
  const subTitle = typeof view.subTitle === "string" ? view.subTitle : "";
  const trimedSubTitle = subTitle.trim();

  return trimedSubTitle;
};
