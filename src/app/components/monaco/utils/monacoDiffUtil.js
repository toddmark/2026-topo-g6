import * as monaco from "monaco-editor";
import { debounce } from "lodash";
import { calculateLinesInfo } from "./index";
import { getDefaultDiffOptions } from "./config";
import LinesOperation from "./linesOperation";

export default class MonacoDiffUtil {
  diffEditor = null;
  language = null;
  linesOperation = null;
  originalText = null;
  modifiedText = null;
  onDidUpdateDiff = () => {};
  onDidChangeMarkers = () => {};

  constructor(props = {}) {
    const { language = "javascript" } = props;

    this.language = language;
  }

  init = (params = {}) => {
    const {
      options = {},
      override,
      container,
      onDidUpdateDiff = this.onDidUpdateDiff,
      onDidChangeMarkers = this.onDidChangeMarkers,
    } = params;
    const defaultDiffOptions = getDefaultDiffOptions();

    this.onDidUpdateDiff = onDidUpdateDiff;
    this.onDidChangeMarkers = debounce(onDidChangeMarkers, 300);
    this.diffEditor = monaco.editor.createDiffEditor(
      container,
      {
        ...defaultDiffOptions,
        ...options,
      },
      override
    );

    this.linesOperation = new LinesOperation({ diffEditor: this.diffEditor });

    this.#onDidUpdateDiff();
    this.#onDidChangeMarkers();
    this.setModel(params);
  };

  setModel = (params = {}) => {
    const { language = this.language, originalText, modifiedText } = params;

    this.language = language;
    this.originalText = originalText;
    this.modifiedText = modifiedText;

    this.diffEditor.setModel({
      original: monaco.editor.createModel(originalText, language),
      modified: monaco.editor.createModel(modifiedText, language),
    });
  };

  #onDidUpdateDiff = () => {
    this.diffEditor.onDidUpdateDiff(() => {
      const linesInfo = calculateLinesInfo({
        diffEditor: this.diffEditor,
      });

      this.onDidUpdateDiff({ linesInfo });
    });
  };

  #onDidChangeMarkers = () => {
    monaco.editor.onDidChangeMarkers((...args) => {
      this.onDidChangeMarkers();
    });
  };

  showDiff = () => {
    this.linesOperation.foldSameLines();
  };

  showAll = () => {
    this.linesOperation.unfold();
  };

  cleanUp = () => {
    this.diffEditor.dispose();
    this.diffEditor = null;
    this.onDidChangeMarkers.cancel();
  };

  resize = () => {
    this.diffEditor.layout();
  };

  updateOptions = (options = {}) => {
    this.diffEditor.updateOptions(options);
  };

  refreshModel = () => {
    const { language, originalText, modifiedText } = this;

    this.diffEditor.setModel({
      original: monaco.editor.createModel(originalText, language),
      modified: monaco.editor.createModel(modifiedText, language),
    });
  };
}
