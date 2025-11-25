export const IfTypeIsDate = (value) => {
  return value instanceof Date || value === "Date" || value === Date;
};

export const getAdvancedSearchable = (args = {}) => {
  const { column } = args;

  // 如果advancedSearchable为boolean类型，则返回advancedSearchable，否则返回true
  const advancedSearchable =
    typeof column.advancedSearchable === "boolean"
      ? column.advancedSearchable
      : true;

  return advancedSearchable;
};

/**
 * 导出Excel
 * @param {Object} options 配置项
 * @param {Array} options.page 表格数据
 * @param {Array} options.columns 列配置
 * @param {String} [options.fileName] 导出的文件名
 * @param {Object} options.vm Vue实例
 * @param {Function} [options.getCellStyle] 获取单元格样式的回调函数
 * @param {Function} [options.getColumnWidth] 获取列宽的回调函数
 * @returns {Promise<void>}
 */
export async function exportExcel(args = {}) {
  const { page, columns, fileName, vm, getCellStyle, getColumnWidth, exportExcelTemplate } = args;

  if (!page || page.length === 0) {
    vm.$message.warning('当前无数据可导出');
    return;
  }

  // 获取可见的列配置（排除操作列等）
  const visibleColumns = columns.filter(column => {
    // 排除隐藏列
    if (typeof column.hidden === 'function' && column.hidden()) {
      return false;
    }
    if (column.hidden === true) {
      return false;
    }
    // 排除操作列
    if (column.type === 'operation' || column.type === 'expand') {
      return false;
    }
    return true;
  });

  // 构建表头配置
  const headers = visibleColumns.map(column => ({
    header: column.label || column.name,
    key: column.name,
    style: {
      font: { bold: true, size: 12 },
      alignment: {
        horizontal: 'center',
        vertical: 'middle',
        wrapText: true
      },
      fill: {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'F1F4F5' } // 设置背景色为 #F1F4F5
      },
      border: {
        top: { style: 'thin', color: { argb: 'D9D9D9' } },
        left: { style: 'thin', color: { argb: 'D9D9D9' } },
        bottom: { style: 'thin', color: { argb: 'D9D9D9' } },
        right: { style: 'thin', color: { argb: 'D9D9D9' } }
      }
    }
  }));

  const { showDate, getCellValue, getCellMetaLabel } = vm.$refs.table;

  // 构建数据
  const data = page.map(row => {
    const rowData = {};
    visibleColumns.forEach(column => {
      const { name: columnName } = column;
      let value = getCellValue(row, column);

      // 处理枚举值
      if (column.enum && value != null) {
        const enumOptions = vm.__getOptions(column.enum);
        const matchedOption = enumOptions?.find(opt => opt.value === value);
        if (matchedOption) {
          value = matchedOption.label;
        }
      }
      // 处理自定义选项
      else if (column.options && value != null) {
        const matchedOption = column.options.find(opt => opt.value === value);
        if (matchedOption) {
          value = matchedOption.label;
        }
      }
      // 处理布尔值
      else if (typeof value === 'boolean') {
        value = value ? '是' : '否';
      } else if (column.type === "perf") {
        value = vm.$refs.table?.getPerfCellValue(row, column) || '';
      } else if (['Date', Date].includes(column.type)) {
        value = showDate(value, column) || '';
      } else if (column.type === "template") {
        value = exportExcelTemplate({ row, column }) || '';
      } else if (column.type === "organization") {
        const id = row[columnName];
        value = vm.$translateOrganizationName({ id }) || '';
      } else if (column.type === "meta") {
        value = getCellMetaLabel(getCellValue(row, column),column.metaTemplate) || '';
      } else if (value == null) { // // 处理null/undefined
        value = '';
      }

      // 设置单元格值和样式
      rowData[columnName] = value;

      // 确保 rowData.style 对象存在
      if (!rowData.style) rowData.style = {};

      // 使用回调函数处理单元格样式
      if (getCellStyle && typeof getCellStyle === 'function') {
        const cellStyle = getCellStyle({ columnName, column, value, row });
        if (cellStyle) {
          rowData.style[columnName] = cellStyle;
        }
      }
    });
    return rowData;
  });

  try {
    // 导入exportToExcel函数
    const { exportToExcel } = await import('@/utils/exceljsUtil');

    // 生成文件名（使用当前时间戳）
    const now = new Date();
    const timestamp = now.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).replace(/[\/\:\s]/g, '');
    const filename = fileName || `数据导出_${timestamp}`;

    // 设置列宽配置
    const columnWidths = {};

    // 使用回调函数处理列宽
    if (getColumnWidth && typeof getColumnWidth === 'function') {
      const customColumnWidths = getColumnWidth({ headers, columns: visibleColumns });
      if (customColumnWidths && typeof customColumnWidths === 'object') {
        Object.assign(columnWidths, customColumnWidths);
      }
    }

    // 导出Excel
    const result = await exportToExcel({
      headers,
      data,
      filename,
      sheetName: 'Sheet1',
      columnWidths: columnWidths
    });

    if (result.success) {
      vm.$message.success('导出成功');
    } else {
      vm.$message.error('导出失败' + (result.message || ''));
    }
  } catch (error) {
    console.error('导出失败:', error);
    vm.$message.error('导出失败: ' + (error.message || '未知错误'));
  }
}
