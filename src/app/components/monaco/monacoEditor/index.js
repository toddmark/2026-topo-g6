import store from "@/store/index";
import ResizeObserverUtil from "@/utils/resizeObserverUtil.js";
import MonacoEditorUtil from "../utils/monacoEditorUtil";
import { theme2Editor } from "../utils/config";

export default {
  name: "MonacoEditor",
  props: {
    text: {
      type: String,
      default: "",
    },
    options: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      editorUtilIns: new MonacoEditorUtil(),
      observerUtil: new ResizeObserverUtil(),
    };
  },
  watch: {
    text: {
      handler(text) {
        if (text === this.editorUtilIns.editor.getValue()) return;
        this.editorUtilIns.setModel({ text });
      },
    },
    $$theme: {
      handler(val) {
        this.changeTheme(val);
      },
    },
  },
  mounted() {
    this.initEditor();
    this.observerUtil.addResizeListener({
      dom: this.$refs.monacoEditor,
      handler: () => this.editorUtilIns.resize(),
    });
  },
  beforeDestroy() {
    this.editorUtilIns.cleanUp();
    this.observerUtil.removeResizeListener();
  },
  methods: {
    initEditor() {
      const { options, text } = this;
      const { monacoEditor: container } = this.$refs;

      this.editorUtilIns.init({
        container,
        options: {
          theme: theme2Editor[store.getters.theme],
          value: text,
          ...options,
        },
      });

      this.editorUtilIns.editor.onDidChangeModelContent((event) => {
        const value = this.editorUtilIns.editor.getValue();
        this.$emit("update:text", value);
        this.$emit("did-change-model-content", { event, value });
      });
    },
    refreshModel() {
      this.editorUtilIns.refreshModel();
    },
    changeTheme() {
      this.editorUtilIns.updateOptions({
        theme: theme2Editor[this.$$theme],
      });
    },
  },
};
