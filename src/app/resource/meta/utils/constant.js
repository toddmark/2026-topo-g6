export const getPermissionOpts = (metaName) => {
  return [
    {
      label: "查看",
      value: `cmdb:resource:${metaName}:view`,
    },
    {
      label: "编辑",
      value: `cmdb:resource:${metaName}:edit`,
    },
    {
      label: "删除",
      value: `cmdb:resource:${metaName}:del`,
    },
  ];
};
