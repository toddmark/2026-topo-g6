import CredentialSelect from "@/app/components/credential/select/index.vue";
import { getArray } from "@/utils/index";
import {
  fetchCredentials,
  setResourceCredential,
  getSelectedProtocol,
  saveSelectedProtocol,
} from "./utils/request.js";

export default {
  name: "CredentialDialog",
  components: { CredentialSelect },
  props: {
    resourceId: {
      type: Number,
    },
    ip: {
      type: String,
    },
    metaClass: {
      type: String,
    },
    credentialsSwitch: {
      type: Array,
      default: () => [],
    },
    checkboxVisible: {
      type: Boolean,
      default: false,
    },
    isAutoCheck: {
      type: Boolean,
      default: false,
    },
    closeOnConfirm: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      loading: false,
      credentialOptions: [],
      cfmBtnLoading: false,
      checkedProtocol: "",
    };
  },
  created() {
    this.init();
  },
  methods: {
    async init() {
      this.loading = true;

      await this.getCredentialOptions();

      // 如果checkbox可见
      if (this.checkboxVisible) {
        const { data: checkedProtocol } = await this.getSelectedProtocol();
        this.autoCheck({ checkedProtocol });
      }

      this.loading = false;
    },
    async getCredentialOptions() {
      const dictionaryCache = this.$store.getters.dictionaryInfo;
      let credentialOptions = JSON.parse(
        JSON.stringify(
          getArray(dictionaryCache.monitor_credential_protocol.options)
        )
      );
      const { credentials } = await fetchCredentials({
        resourceId: this.resourceId,
      });

      credentialOptions = credentialOptions.filter((opt) => {
        const ifShowAllCredentials = this.credentialsSwitch.length === 0;

        if (ifShowAllCredentials) {
          return true;
        } else {
          return this.credentialsSwitch.includes(opt.value);
        }
      });

      if (credentials) {
        credentialOptions = credentialOptions.map((opt) => {
          const credential = credentials[opt.value];
          if (credential) {
            const { credential: name } = credential;
            opt.credentialName = name;
            const id = credential.credentialId;
            opt.credential = { ...credential, name, id };
          }

          return opt;
        });
      }

      this.credentialOptions = credentialOptions;
    },
    async getSelectedProtocol() {
      const { resourceId, ip, metaClass, credentialOptions } = this;
      const { success, data, message } = await getSelectedProtocol({
        resourceId,
        ip,
        metaClass,
        credentialOptions,
      });

      if (success) {
        this.checkedProtocol = data;
      } else {
        this.$errorTip(message);
      }

      return { data };
    },
    autoCheck({ checkedProtocol }) {
      if (!this.isAutoCheck) {
        return;
      }

      if (checkedProtocol) {
        this.checkedProtocol = checkedProtocol;
      } else {
        const targetOpt = this.credentialOptions.find(
          (item) => item.credentialName
        );

        if (targetOpt) {
          this.checkedProtocol = targetOpt.value;
        } else {
          this.checkedProtocol = this.credentialOptions[0]?.value || "";
        }
      }
    },
    handleCredentialSelect({ credentailItem, credential }) {
      credentailItem.credential = { ...credential };
    },
    close() {
      this.$emit("close");
      this.$emit("update:visible", false);
    },
    async saveSelectedProtocol() {
      const { checkedProtocol, resourceId } = this;
      const { success, message } = await saveSelectedProtocol({
        protocol: checkedProtocol,
        resourceId,
        metaClass: this.metaClass,
      });

      if (!success) {
        this.$error(message);
      }
    },
    async setResourceCredential() {
      const credentials = this.credentialOptions.reduce((credentials, opt) => {
        if (opt.credential) {
          credentials[opt.credential.protocol] = opt.credential;
        }

        return credentials;
      }, {});

      const { success, results } = await setResourceCredential({
        resourceId: this.resourceId,
        credentials,
      });

      if (success) {
        const { checkedProtocol } = this;

        this.$message.success("设置凭据成功");
        this.$emit("confirm", { selectedProtocol: credentials[checkedProtocol] });

        if (this.closeOnConfirm) {
          this.close();
        }
      } else {
        const errorMessages = results.reduce((errorMessages, result) => {
          const { success, protocol, message } = result;

          if (!success) {
            errorMessages.push(`${protocol}凭据绑定失败，原因: ${message}`);
          }

          return errorMessages;
        }, []);

        this.$showResults({ msgs: errorMessages });
      }
    },
    async confirm() {
      this.cfmBtnLoading = true;

      if (this.checkboxVisible) {
        await this.saveSelectedProtocol();
      }

      await this.setResourceCredential();

      this.cfmBtnLoading = false;
    },
    getCheckboxValue(params = {}) {
      const { protocol } = params;
      return this.checkedProtocol === protocol;
    },
    checkboxChange({ protocol }) {
      this.checkedProtocol = protocol;
    },
  },
};
