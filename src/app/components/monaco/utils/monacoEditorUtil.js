const monaco = require("monaco-editor/esm/vs/editor/editor.api");
import { getEditorOptions } from "./config";

export default class MonacoDiffUtil {
  editor = null;
  text = null;
  language = null;

  constructor(props = {}) {
    const { language = "shell" } = props;

    this.language = language;
  }

  init = (params = {}) => {
    const { container, options = {} } = params;
    const defaultEditorOptions = getEditorOptions();

    this.language = options.language || this.language;
    // Hover on each property to see its docs!
    this.editor = monaco.editor.create(container, {
      language: this.language,
      ...defaultEditorOptions,
      ...options,
    });
  };

  setModel = (params = {}) => {
    const { language = this.language, text } = params;
    this.language = language;
    this.text = text;
    this.editor.setModel(monaco.editor.createModel(text, language));
  };

  cleanUp = () => {
    this.editor.dispose();
    this.editor = null;
  };

  resize = () => {
    this.editor.layout();
  };

  refreshModel = () => {
    const { language, text } = this;

    this.editor.setModel(monaco.editor.createModel(text, language));
  };

  updateOptions = (options = {}) => {
    this.editor.updateOptions(options);
  };
}
