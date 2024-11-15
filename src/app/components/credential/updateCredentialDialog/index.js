import {
  getProtocolsComponents,
  handleProtocolChange,
} from "@/app/components/credential/utils/index";
import { protocol2Root } from "@/app/components/credential/utils/config";
import Placeholder from "@/app/components/credential/placeholder/index.vue";
import { getDefaultForm } from "./utils/config";
import { getData, save } from "./utils/request";
const protocolsComponents = getProtocolsComponents();

export default {
  name: "updateCredentialDialog",
  components: { Placeholder, ...protocolsComponents },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    name: {
      type: String,
      default: "",
    },
  },
  data() {
    const form = getDefaultForm();

    return { form, properties: [], loading: false, saving: false };
  },
  computed: {
    title() {
      return this.name ? "编辑访问凭据" : "新增访问凭据";
    },
    protocol() {
      return this.form.protocol;
    },
    resourceMetaRoot() {
      const root = protocol2Root[this.form.protocol];
      return root ? root : "Resource";
    },
    ifAddMode() {
      return !Boolean(this.name);
    },
    ifEditMode() {
      return Boolean(this.name);
    },
  },
  created() {
    if (this.name) {
      this.getData();
    }
  },
  methods: {
    async getData() {
      this.loading = true;
      const { form, properties } = await getData({ name: this.name, vm: this });
      this.loading = false;
      this.$set(this, "form", form);
      this.properties = properties;
    },
    handleProtocolChange(protocol) {
      handleProtocolChange({ form: this.form, protocol });
    },
    close() {
      this.$emit("close");
    },
    validate() {
      const validatePromise = new Promise((resolve) => {
        const returnData = { result: false, message: "" };

        try {
          this.$refs.protocol.validate((valid) => {
            returnData.result = valid;
          });
        } catch (err) {
          returnData.result = false;
          returnData.message = err;
        }

        return resolve(returnData);
      });

      return validatePromise;
    },
    async save() {
      const { result: valiResult } = await this.validate();
      if (!valiResult) return;

      const data = this.form;

      if (!data.resourceClass) {
        data.resourceClass = "Resource";
      }

      this.saving = true;

      const { result, res, message } = await save({ data, name: this.name });

      this.saving = false;

      if (result) {
        this.$message({
          message: "保存成功",
          type: "success",
        });

        this.$emit("success", { data: res.data, name: this.name });
      } else {
        this.$errorTip(message);
      }
    },
  },
};
