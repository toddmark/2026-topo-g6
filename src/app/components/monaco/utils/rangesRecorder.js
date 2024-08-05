const monaco = require("monaco-editor/esm/vs/editor/editor.api");

export default class RangesRecorder {
  editor = null;
  ranges = [];
  currentLineNumber = 1;
  type = null;
  type2MethodName = {
    original: "pushOriginal",
    modified: "pushModified",
  };

  constructor(props = {}) {
    const { type, editor } = props;
    this.type = type;
    this.editor = editor;
  }

  pushOriginal = (params = {}) => {
    const { change } = params;
    const {
      originalStartLineNumber,
      originalEndLineNumber,
      modifiedStartLineNumber,
      modifiedEndLineNumber,
    } = change;
    const ifAdd = originalEndLineNumber === 0; // 新增
    const ifDelete = modifiedEndLineNumber === 0; // 删除

    if (ifAdd) {
      this.ranges.push({
        start: this.currentLineNumber,
        end: originalStartLineNumber,
      });

      this.currentLineNumber = originalStartLineNumber + 1;
    } else if (ifDelete) {
      this.ranges.push({
        start: this.currentLineNumber,
        end: originalStartLineNumber - 1,
      });

      this.currentLineNumber = originalEndLineNumber + 1;
    } else {
      this.ranges.push({
        start: this.currentLineNumber,
        end: originalStartLineNumber - 1,
      });

      this.currentLineNumber = originalEndLineNumber + 1;
    }
  };

  pushModified = (params = {}) => {
    const { change } = params;
    const {
      originalStartLineNumber,
      originalEndLineNumber,
      modifiedStartLineNumber,
      modifiedEndLineNumber,
    } = change;
    const ifAdd = originalEndLineNumber === 0; // 新增
    const ifDelete = modifiedEndLineNumber === 0; // 删除

    if (ifAdd) {
      this.ranges.push({
        start: this.currentLineNumber,
        end: modifiedStartLineNumber - 1,
      });

      this.currentLineNumber = modifiedEndLineNumber + 1;
    } else if (ifDelete) {
      this.ranges.push({
        start: this.currentLineNumber,
        end: modifiedStartLineNumber,
      });

      this.currentLineNumber = modifiedStartLineNumber + 1;
    } else {
      this.ranges.push({
        start: this.currentLineNumber,
        end: modifiedStartLineNumber - 1,
      });

      this.currentLineNumber = modifiedEndLineNumber + 1;
    }
  };

  push = (params = {}) => {
    const { type, type2MethodName } = this;
    const methodName = type2MethodName[type];

    this[methodName](params);
  };

  pushTail = () => {
    const model = this.editor.getModel();
    const lineCount = model.getLineCount();

    if (lineCount >= this.currentLineNumber) {
      this.ranges.push({
        start: this.currentLineNumber,
        end: lineCount,
      });
      this.currentLineNumber = lineCount;
    }
  };

  getRanges = () => {
    return this.ranges;
  };

  getRangesWidthDistance = () => {
    return this.ranges.reduce((accumulator, range, index, ranges) => {
      const { start, end } = range;
      const ifFirstRange = index === 0;
      const ifLastRange = index === ranges.length - 1;
      const lineCount = end - start + 1;

      if (ifFirstRange) {
        if (lineCount >= 6) {
          accumulator.push({ start, end: end - 3 });
        }
      } else if (ifLastRange) {
        if (lineCount >= 6) {
          accumulator.push({ start: start + 3, end });
        }
      } else {
        if (lineCount >= 9) {
          accumulator.push({ start: start + 3, end: end - 3 });
        }
      }

      return accumulator;
    }, []);
  };

  setRangesHidden = () => {
    const rangesIns = this.getRangesWidthDistance().map(
      (range) => new monaco.Range(range.start, 1, range.end, 1)
    );
    this.editor.setHiddenAreas(rangesIns);
  };

  clearRangesHidden = () => {
    this.editor.setHiddenAreas([]);
  };
}
