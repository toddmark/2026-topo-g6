import store from "@/store/index";
import ResizeObserverUtil from "@/utils/resizeObserverUtil.js";
import MonacoDiffUtil from "../utils/monacoDiffUtil";
import { theme2Editor } from "../utils/config";

export default {
  name: "MonacoDiff",
  props: {
    originalText: {
      type: String,
      default: "",
    },
    modifiedText: {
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
      monacoDiffIns: new MonacoDiffUtil(),
      observerUtil: new ResizeObserverUtil(),
      linesInfo: {
        sameLines: 0,
        addedLines: 0,
        removedLines: 0,
        modifiedLines: 0,
      },
    };
  },
  watch: {
    originalText: {
      handler(originalText) {
        const { modifiedText } = this;
        this.monacoDiffIns.setModel({ originalText, modifiedText });
      },
    },
    modifiedText: {
      handler(modifiedText) {
        const { originalText } = this;
        this.monacoDiffIns.setModel({ originalText, modifiedText });
      },
    },
    $$theme: {
      handler(val) {
        this.changeTheme(val);
      },
    },
  },
  mounted() {
    this.initMonacoDiff();
    this.observerUtil.addResizeListener({
      dom: this.$refs.monacoDiffDom,
      handler: () => this.monacoDiffIns.resize(),
    });
  },
  beforeDestroy() {
    this.monacoDiffIns.cleanUp();
    this.observerUtil.removeResizeListener();
  },
  methods: {
    initMonacoDiff() {
      const { options, originalText, modifiedText } = this;
      const { monacoDiffDom: container } = this.$refs;

      this.monacoDiffIns.init({
        container,
        options: {
          theme: theme2Editor[store.getters.theme],
          ...options,
        },
        originalText,
        modifiedText,
        onDidUpdateDiff: this.onDidUpdateDiff,
        onDidChangeMarkers: this.onDidChangeMarkers,
      });
    },
    onDidUpdateDiff({ linesInfo }) {
      this.linesInfo = linesInfo;
      this.$emit("onDidUpdateDiff");
    },
    onDidChangeMarkers() {
      this.$emit("onDidChangeMarkers");
    },
    showDiff() {
      this.monacoDiffIns.showDiff();
    },
    showAll() {
      this.monacoDiffIns.showAll();
    },
    refreshModel() {
      this.monacoDiffIns.refreshModel();
    },
    changeTheme() {
      this.monacoDiffIns.updateOptions({
        theme: theme2Editor[this.$$theme],
      });
    },
  },
};
