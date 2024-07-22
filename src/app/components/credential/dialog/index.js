import CredentialSelect from "@/app/components/credential/select/index.vue";
import { fetchCredentials, setResourceCredential } from "./utils/request.js";

export default {
  name: "CredentialDialog",
  components: { CredentialSelect },
  props: {
    resourceId: {
      type: Number,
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
      const credentialOptions =
        dictionaryCache.monitor_credential_protocol.options;
      const { credentials } = await fetchCredentials({
        resourceId: this.resourceId,
      });

      if (credentials) {
        credentialOptions = credentialOptions.map((opt) => {
          const credential = credentials[opt.protocol];
          if (credential) {
            const { credential: name } = credential;
            opt.credentialName = name;
            opt.credential = { ...credential, name };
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

      const { success } = await setResourceCredential({
        resourceId: this.resourceId,
        credentials,
      });

      if (success) {
        this.$message.success("设置凭据成功");
      }

      this.cfmBtnLoading = false;

      this.close();
    },
  },
};
