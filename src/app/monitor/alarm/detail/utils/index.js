export const ifShowRealTime = (args = {}) => {
  const { row, vm } = args;

  return (
    row.dataType != "string" &&
    row.dataType != "enum" &&
    !row.isKey &&
    row.dataType != "timetick" &&
    row.indicatorName != "ip_status" &&
    row.indicatorName != "dev_status" &&
    vm.form.resourceClass != "Link" &&
    vm.form.resourceClass != "PhysicalLink" &&
    (row.indicatorName != "host_info" ||
      (row.indicatorName == "host_info" && row.itemName != "uptime")) &&
    (row.indicatorName != "system" ||
      (row.indicatorName == "system" && row.itemName != "upTime")) &&
    !vm.resourceDeleted
  );
};
