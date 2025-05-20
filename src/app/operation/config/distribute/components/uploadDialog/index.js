import { upload } from "./utils/request";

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
        uploadCode: this.dialog.form.uploadCode,
      },
      rules: {
        fileName: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      loading: false,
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
    onClickUpload() {
      this.$refs.fileInput.click();
    },
    readFile(e) {
      return new Promise((resolve) => {
        const result = { success: true };
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target.result;
          const pos = this.$refs.fileInput.value.lastIndexOf("\\");
          const fileName = this.$refs.fileInput.value.substring(pos + 1);

          this.form.fileName = fileName;
          this.form.config = content;
          resolve(result);
        };
        reader.onerror = (e) => {
          this.$errorTip("文件读取失败");
          result.success = false;
          resolve(result);
        };
        reader.readAsText(file);
      });
    },
    async uploadFile(e) {
      const file = e.target.files[0];

      if (file) {
        const mb = file.size / (1024 * 1024);
        if (mb > 5) {
          this.$message({
            message: "文件不能超过5M，请重新上传！",
            type: "warning",
          });
          return;
        }

        const { success, message, fileCode } = await upload(
          file,
          "config.restore"
        );

        if (success) {
          this.form.uploadCode = fileCode;
        } else {
          this.$errorTip(message);
        }
      }
    },
    async fileChange(e) {
      const promiseList = [];
      promiseList.push(this.uploadFile(e));
      promiseList.push(this.readFile(e));

      this.loading = true;
      await Promise.all(promiseList);
      this.loading = false;
    },
    removeFile() {
      this.$refs.fileInput.value = "";
      this.form.config = "";
      this.form.fileName = "";
    },
  },
};
