import FormBody from "@/app/form/running/body.vue";
import { getForm, save } from "./utils/request";

export default {
  name: "AddSubnetDialog",
  components: { FormBody },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    node: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      form: null,
      formName: "",
      object: { metaClass: "" },
      mode: { type: "add" },
      dialogLoading: false,
      cfmBtnLoading: false,
    };
  },
  async created() {
    this.dialogLoading = true;

    const { form, object, formName } = await getForm();
    this.form = form;
    this.object = object;
    this.formName = formName;

    this.dialogLoading = false;
  },
  methods: {
    close() {
      this.$emit("close");
    },
    confirm() {
      this.$refs.form
        .$validate()
        .then(async () => {
          this.cfmBtnLoading = true;
          console.log(this.node)

          const { result } = await save({
            vm: this,
            formName: this.formName,
            object: this.object,
          });

          this.cfmBtnLoading = false;

          if (result) {
            this.close();
          }
        });
    },
  },
};
