export const getPermissionOpts = (metaName) => {
  if (!metaName) return [];
  
  return [
    {
      label: "查看",
      value: `cmdb:resource:${metaName}:view`,
      type: "view",
      disabled: false,
    },
    {
      label: "编辑",
      value: `cmdb:resource:${metaName}:edit`,
      type: "edit",
      disabled: true,
    },
    {
      label: "删除",
      value: `cmdb:resource:${metaName}:del`,
      type: "del",
      disabled: true,
    },
  ];
};
