import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";

export default {
  name: "ConfigFileDialog",
  components: { MonacoEditor },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "",
    },
    text: {
      type: String,
      default: "",
    },
  },
  methods: {
    close() {
      this.$emit("close");
    },
  },
};
