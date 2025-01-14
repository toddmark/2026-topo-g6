import meta from "@/utils/meta.js";

export const canBeAdded = (row) => {
  return row.status == 0 || row.status == 2;
};

export const canBeDeleted = (row) => {
  return row.status == 1 || row.status == 2;
};

export const canBeIgnored = (row) => {
  return row.status == 0;
};

export const isLinkMeta = (row) => {
  return meta.is(row.metaClass, "Link");
};
