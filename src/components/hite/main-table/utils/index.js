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
 * @returns {Promise<void>}
 */
export async function exportExcel({ page, columns, fileName, vm }) {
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

  // 构建数据
  const data = page.map(row => {
    const rowData = {};
    visibleColumns.forEach(column => {
      const { name: columnName } = column;
      let value = row[columnName];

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
      }
      // 处理null/undefined
      else if (value == null) {
        value = '';
      }

      // 设置单元格值和样式
      rowData[columnName] = value;

      // 确保 rowData.style 对象存在
      if (!rowData.style) rowData.style = {};

      // 添加条件样式
      if ((columnName === 'monitorState' || column.name === 'monitorState')) {
        // 管理状态列：启用(绿色#339f28)，停用(红色#F84040)
        const fontColor = value === '启用' ? 'FF339F28' : 'FFF84040';
        const colKey = columnName || column.name;
        rowData.style[colKey] = {
          font: {
            color: { argb: fontColor },
            bold: false
          }
        };
      }
      else if ((columnName === 'workingState' || column.name === 'workingState')) {
        // 运行状态列：在线(绿色#339f28)，离线(红色#F84040)，未知(灰色#979797)
        const fontColor = value === '在线' ? 'FF339F28' :
                        value === '离线' ? 'FFF84040' : 'FF979797';
        const colKey = columnName || column.name;
        rowData.style[colKey] = {
          font: {
            color: { argb: fontColor },
            bold: false
          }
        };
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
    
    // 为连续运行时长列设置固定宽度
    const runtimeColumn = headers.find(h => h.header === '连续运行时长' || h.key === 'runtime');
    if (runtimeColumn) {
      columnWidths[runtimeColumn.key] = 20; // 设置固定宽度为20个字符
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
