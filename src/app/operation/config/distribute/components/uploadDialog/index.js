export default {
  name: "UploadDialog",
  props: {
    dialog: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      form: {
        id: this.dialog.form.id,
        fileName: this.dialog.form.fileName,
        config: this.dialog.form.config,
      },
      rules: {
        fileName: [{ required: true, message: "不能为空", trigger: "change" }],
      },
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    confirm() {
      this.$refs.confirmForm.validate((valid) => {
        if (valid) {
          this.$emit("confirm", this.form);
        } else {
          return false;
        }
      });
    },
    uploadFile() {
      this.$refs.fileInput.click();
    },
    fileChange(e) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target.result;
        const pos = this.$refs.fileInput.value.lastIndexOf("\\");
        const fileName = this.$refs.fileInput.value.substring(pos + 1);

        this.form.fileName = fileName;
        this.form.config = content;
      };
      reader.readAsText(file);
    },
    removeFile() {
      this.$refs.fileInput.value = "";
      this.form.config = "";
      this.form.fileName = "";
    },
  },
};
