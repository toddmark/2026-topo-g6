import RangesRecorder from "./rangesRecorder";

export default class LinesOperation {
  diffEditor = null;
  originalRangesRecorder = null;
  modifiedRangesRecorder = null;

  constructor(props = {}) {
    const { diffEditor } = props;
    this.diffEditor = diffEditor;
    this.originalRangesRecorder = new RangesRecorder({
      type: "original",
      editor: diffEditor.getOriginalEditor(),
    });
    this.modifiedRangesRecorder = new RangesRecorder({
      type: "modified",
      editor: diffEditor.getModifiedEditor(),
    });
  }

  foldSameLines = () => {
    const { diffEditor, originalRangesRecorder, modifiedRangesRecorder } = this;

    // 使用类实现
    const lineChanges = diffEditor.getLineChanges(); // 获取行变化信息

    lineChanges.forEach((change, index) => {
      originalRangesRecorder.push({ change });
      modifiedRangesRecorder.push({ change });
    });

    originalRangesRecorder.pushTail();
    modifiedRangesRecorder.pushTail();

    originalRangesRecorder.setRangesHidden();
    modifiedRangesRecorder.setRangesHidden();
  };

  unfold = () => {
    const { originalRangesRecorder, modifiedRangesRecorder } = this;
    originalRangesRecorder.clearRangesHidden();
    modifiedRangesRecorder.clearRangesHidden();
  };
}
