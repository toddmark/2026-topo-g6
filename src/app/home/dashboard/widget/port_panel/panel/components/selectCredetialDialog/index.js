export default {
  name: "SelectCredentialDialog",
  props: {
    options: {
      type: Array,
      default: () => [],
    },
    portData: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      credentialName: this.options[0].value,
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    async confirm() {
      const { credentialName, portData } = this;
      const option = this.options.find(
        (option) => option.value === credentialName
      );

      if (option) {
        const { credential } = option;
        this.$emit("confirm", { credentialObj: credential, portData });
      }
    },
  },
};
