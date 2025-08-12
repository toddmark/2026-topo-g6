import { OFFLINE_RECOVER_SOURCE } from "./constant";

export const getPerfIndicatorItemTableConfig = (args = {}) => {
  const { vm } = args;
  const form = vm.formData();

  const columns = [
    { name: "itemLabel", label: "指标项名称", width: 100 },
    {
      name: "keyValueLabel",
      label: "键值",
      width: 80,
      hidden: () => {
        return !vm.isCollectionType;
      },
    },
    { name: "value", label: "告警值", type: "template", width: 100 },
  ];

  // 由离线规则恢复告警，列加入”恢复值“
  if (
    form.alarmStatus === "RECOVER" &&
    form.dataSource.recoverSource === OFFLINE_RECOVER_SOURCE
  ) {
    columns.push({
      name: "recoverValue",
      label: "恢复值",
      type: "template",
      width: 100,
    });
  }

  const tableConfig = {
    height: 300,
    selectMode: false,
    columns,
    sort: { column: "value", order: "desc" },
    pageNum: 1,
    pageSize: 15,
  };

  // 如果不在弹框中使用，显示操作列
  if (!vm.isUseInDialog) {
    tableConfig.operation = {
      width: 80,
      actions: [
        {
          label: "历史数据",
          icon: "&#xe633;",
          act: vm.showRecoverChart,
          hide: true,
          validate: (row, index) => {
            return (
              row.dataType != "string" &&
              row.dataType != "enum" &&
              !row.isKey &&
              row.dataType != "timetick" &&
              (row.indicatorName != "host_info" ||
                (row.indicatorName == "host_info" &&
                  row.itemName != "uptime")) &&
              (row.indicatorName != "system" ||
                (row.indicatorName == "system" && row.itemName != "upTime")) &&
              !vm.resourceDeleted
            );
          },
        },
        {
          label: "实时数据",
          icon: "&#xe632;",
          act: vm.showAlarmChart,
          hide: true,
          validate: (row, index) => {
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
                (row.indicatorName == "host_info" &&
                  row.itemName != "uptime")) &&
              (row.indicatorName != "system" ||
                (row.indicatorName == "system" && row.itemName != "upTime")) &&
              !vm.resourceDeleted
            );
          },
        },
      ],
    };
  }

  return tableConfig;
};

export const getPerfSamplingIndicatorItemTableConfig = (args = {}) => {
  const { vm } = args;
  const form = vm.formData();

  const columns = [
    { name: "itemLabel", label: "指标项名称", width: 100 },
    {
      name: "keyValueLabel",
      label: "键值",
      width: 80,
      hidden: () => {
        return !vm.isCollectionType;
      },
    },
    { name: "value", label: "采集值", type: "template", width: 100 },
  ];

  // 由离线规则恢复告警，列加入”恢复值“
  if (
    form.alarmStatus === "RECOVER" &&
    form.dataSource.recoverSource === OFFLINE_RECOVER_SOURCE
  ) {
    columns.push({
      name: "recoverValue",
      label: "恢复值",
      type: "template",
      width: 100,
    });
  }

  const tableConfig = {
    height: 300,
    selectMode: false,
    columns,
    sort: { column: "value", order: "desc" },
    pageNum: 1,
    pageSize: 15,
  };

  // 如果不在弹框中使用，显示操作列
  if (!vm.isUseInDialog) {
    tableConfig.operation = {
      width: 80,
      actions: [
        {
          label: "历史数据",
          icon: "&#xe633;",
          act: vm.showRecoverChart,
          hide: true,
          validate: (row, index) => {
            return (
              row.dataType != "string" &&
              row.dataType != "enum" &&
              !row.isKey &&
              row.dataType != "timetick" &&
              (row.indicatorName != "host_info" ||
                (row.indicatorName == "host_info" &&
                  row.itemName != "uptime")) &&
              (row.indicatorName != "system" ||
                (row.indicatorName == "system" && row.itemName != "upTime")) &&
              !vm.resourceDeleted
            );
          },
        },
        {
          label: "实时数据",
          icon: "&#xe632;",
          act: vm.showAlarmChart,
          hide: true,
          validate: (row, index) => {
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
                (row.indicatorName == "host_info" &&
                  row.itemName != "uptime")) &&
              (row.indicatorName != "system" ||
                (row.indicatorName == "system" && row.itemName != "upTime")) &&
              !vm.resourceDeleted
            );
          },
        },
      ],
    };
  }

  return tableConfig;
};

export const getOfflineRecoverTableConfigInTrapAlarm = (args = {}) => {
  return {
    height: 300,
    selectMode: false,
    columns: [
      {
        name: "indicatorLabel",
        label: "指标名称",
        sortable: false,
        width: 100,
      },
      {
        name: "indicatorItemLabel",
        label: "指标项名称",
        sortable: false,
        width: 100,
      },
      {
        name: "value",
        label: "采集值",
        type: "template",
        sortable: false,
        width: 100,
      },
    ],
    sort: { column: "value", order: "desc" },
  };
};
