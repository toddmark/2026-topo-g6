export default {
  name: "HiteUploadButton",
  props: {
    text: {
      type: String,
      default: "导入",
    },
    buttonProps: {
      type: Object,
      default: () => ({
        size: "small",
        type: "primary",
      }),
    },
    uploadProps: {
      type: Object,
      default: () => ({}),
    },
  },
  methods: {
    handleClick() {
      this.$refs.fileInput.click();
    },
    handleFileChange(event) {
      const file = event.target.files[0];

      if (file) {
        // TODO: implement upload logic
        console.log("Selected file:", file);
        // Emit the file for parent component to handle
        this.$emit("change", { file });
      }
    },
    clearFiles() {
      this.$refs.fileInput.value = "";
    },
  },
};
