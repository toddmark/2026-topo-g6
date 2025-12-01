import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

/**
 * 导出Excel文件
 * @param {Object} options 配置项
 * @param {Array} options.headers 表头配置
 * @param {Array} options.data 表格数据
 * @param {String} [options.filename='export.xlsx'] 导出的文件名
 * @param {String} [options.sheetName='Sheet1'] 工作表名称
 * @returns {Promise<void>}
 *
 * @example
 * // 使用示例
 * exportToExcel({
 *   headers: [
 *     { header: '姓名', key: 'name', width: 20, style: { font: { bold: true }, alignment: { horizontal: 'center' } } },
 *     { header: '年龄', key: 'age', width: 10 },
 *     { header: '邮箱', key: 'email', width: 30 }
 *   ],
 *   data: [
 *     { name: '张三', age: 25, email: 'zhangsan@example.com' },
 *     { name: '李四', age: 30, email: 'lisi@example.com' }
 *   ],
 *   filename: '用户列表.xlsx',
 *   sheetName: '用户数据'
 * });
 */
/**
 * 导出Excel文件
 * @param {Object} options 配置项
 * @param {Array} options.headers 表头配置
 * @param {Array} options.data 表格数据
 * @param {String} [options.filename='export.xlsx'] 导出的文件名
 * @param {String} [options.sheetName='Sheet1'] 工作表名称
 * @param {Object} [options.columnWidths={}] 列宽配置，例如：{ columnKey: 20 }
 * @returns {Promise<{success: boolean, message: string}>}
 */
export const exportToExcel = async ({
  headers = [],
  data = [],
  filename = "export.xlsx",
  sheetName = "Sheet1",
  columnWidths = {}
} = {}) => {
  const result = {
    success: false,
    message: ""
  };

  try {
    // 创建工作簿
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Hite Portal";
    workbook.created = new Date();

    // 添加工作表
    const worksheet = workbook.addWorksheet(sheetName);

    // 设置列
    worksheet.columns = headers.map((header) => {
      // 优先使用 columnWidths 中的宽度设置，然后是 header 中的 width 属性，最后是默认值 15
      const width = columnWidths[header.key] || header.width || 15;
      
      return {
        header: header.header,
        key: header.key,
        width: width
      };
    });

    // 添加表头样式
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell, colNumber) => {
      const header = headers[colNumber - 1];
      if (header && header.style) {
        cell.font = { ...cell.font, ...(header.style.font || {}) };
        cell.fill = { ...cell.fill, ...(header.style.fill || {}) };
        cell.border = { ...cell.border, ...(header.style.border || {}) };
        cell.alignment = {
          ...cell.alignment,
          ...(header.style.alignment || {}),
        };
      }
      // 默认加粗表头
      cell.font = { ...cell.font, bold: true };
    });

    // 添加数据
    if (data && data.length > 0) {
      data.forEach((item, rowIndex) => {
        // 提取样式数据
        const styleData = item.style;
        const rowData = { ...item };
        delete rowData.style; // 移除样式对象，避免被当作数据

        // 添加行数据
        const row = worksheet.addRow(rowData);

        // 应用单元格样式
        if (styleData) {
          // 获取表头映射，用于列名到列索引的转换
          const headerMap = {};
          headers.forEach((header, index) => {
            const key = header.key || header.name;
            if (key) headerMap[key] = index + 1; // 列索引从1开始
          });

          // 遍历样式对象 (key是列名)
          Object.entries(styleData).forEach(([colName, style]) => {
            try {
              // 获取列索引
              const colIndex = headerMap[colName];
              if (!colIndex) {
                return;
              }

              const cell = row.getCell(colIndex);

              // 应用字体样式
              if (style.font) {
                cell.font = { ...cell.font, ...style.font };
              }

              // 应用其他样式
              if (style.fill) {
                cell.fill = style.fill;
              }
              if (style.border) {
                cell.border = style.border;
              }
              if (style.alignment) {
                cell.alignment = style.alignment;
              }

            } catch (error) {
              console.error('应用样式时出错:', error);
            }
          });
        }
      });

      // 自动调整列宽
      worksheet.columns.forEach(column => {
        let maxLength = 0;
        column.eachCell({ includeEmpty: true }, cell => {
          let columnLength = 0;
          if (cell.value) {
            columnLength = String(cell.value).length;
          }
          if (columnLength > maxLength) {
            maxLength = columnLength;
          }
        });
        column.width = Math.min(Math.max(maxLength + 2, 10), 50); // 设置最小宽度10，最大宽度50
      });
    }

    // 生成Excel文件
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    // 保存文件
    saveAs(blob, filename);

    result.success = true;
    return result;
  } catch (error) {
    console.error("导出Excel失败:", error);
    result.message = error.message;
    return result;
  }
};
