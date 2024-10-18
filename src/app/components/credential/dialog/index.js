import CredentialSelect from "@/app/components/credential/select/index.vue";
import { getArray } from "@/utils/index";
import { fetchCredentials, setResourceCredential } from "./utils/request.js";

export default {
  name: "CredentialDialog",
  components: { CredentialSelect },
  props: {
    resourceId: {
      type: Number,
    },
    credentialsSwitch: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      credentialOptions: [],
      cfmBtnLoading: false,
    };
  },
  created() {
    this.getCredentialOptions();
  },
  methods: {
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
    handleCredentialSelect({ credentailItem, credential }) {
      credentailItem.credential = { ...credential };
    },
    close() {
      this.$emit("close");
      this.$emit("update:visible", false);
    },
    async confirm() {
      this.cfmBtnLoading = true;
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

      this.cfmBtnLoading = false;

      if (success) {
        this.$message.success("设置凭据成功");
        this.close();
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
  },
};
