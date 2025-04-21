import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";

export default {
  name: "ScriptBanner",
  components: { MonacoEditor },
  props: {
    type: {
      type: String,
      default: "",
    },
    script: {
      type: String,
      default: "",
    },
    readonly: {
      type: Boolean,
      default: true,
    },
  },
  methods: {
    onDidChangeModelContent({ value }) {
      this.$emit("did-change-model-content", { value });
    },
  },
};
