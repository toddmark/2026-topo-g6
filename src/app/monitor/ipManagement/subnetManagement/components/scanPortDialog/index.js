import PortTable from "../portTable/index.vue";
import { manualScan, queryForm, saveForm } from "./utils/request";
import { getRules, getPortOptions } from "./utils/config";

export default {
  name: "ScanPortDialog",
  components: { PortTable },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    subnet: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      loading: false,
      form: { ports: [] },
      options: getPortOptions(),
      rules: getRules(),
      cfmBtnLoading: false,
    };
  },
  created() {
    this.init();
  },
  methods: {
    async init() {
      this.loading = true;
      await this.queryForm();
      this.loading = false;
    },
    async queryForm() {
      const { subnet } = this;
      const { success, data, message } = await queryForm({ subnet });

      if (success) {
        this.form.ports = data;
      } else {
        this.$errorTip(message);
      }
    },
    close() {
      this.$emit("close");
    },
    start() {
      this.$emit("start");
    },
    validate() {
      return new Promise((resolve) => this.$refs.form.validate(resolve));
    },
    async confirm() {
      const valid = await this.validate();
      if (!valid) return;

      const { subnet } = this;
      const { ports } = this.form;
      const promiseList = [];
      const reqData = { subnet, ports };
      promiseList.push(saveForm(reqData));
      promiseList.push(manualScan(reqData));

      this.cfmBtnLoading = true;
      const resultList = await Promise.all(promiseList);
      this.cfmBtnLoading = false;

      const [saveResult, scanResult] = resultList;

      if (!saveResult.success) {
        console.error(saveResult.message);
      }

      if (scanResult.success) {
        this.start();
        this.close();
      } else {
        this.$errorTip(scanResult.message);
      }
    },
  },
};
