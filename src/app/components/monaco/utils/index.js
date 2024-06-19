// 计算相同的行数
export const calculateLinesInfo = (params = {}) => {
  const { diffEditor } = params;
  // 获取行变化信息
  const lineChanges = diffEditor.getLineChanges();
  const { original: originalModel } = diffEditor.getModel();

  const originalLineCount = originalModel.getLineCount(); // 总行数
  let addedLines = 0;
  let removedLines = 0;
  let modifiedLines = 0;

  lineChanges.forEach((change) => {
    if (change.modifiedEndLineNumber === 0) {
      // 行被删除
      removedLines +=
        change.originalEndLineNumber - change.originalStartLineNumber + 1;
    } else if (change.originalEndLineNumber === 0) {
      // 行被添加
      addedLines +=
        change.modifiedEndLineNumber - change.modifiedStartLineNumber + 1;
    } else {
      // 行被修改
      modifiedLines += Math.max(
        change.originalEndLineNumber - change.originalStartLineNumber + 1,
        change.modifiedEndLineNumber - change.modifiedStartLineNumber + 1
      );
    }
  });

  const sameLines = Math.max(
    originalLineCount - removedLines - modifiedLines,
    0
  );

  return { sameLines, addedLines, removedLines, modifiedLines };
};
