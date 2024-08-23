import ruleSvc from "@/api/dev/securityControlRuleService";
import MetaResource from "@/app/components/meta/resource/index.vue";
import { getObject } from "@/utils/index";

export default {
  name: "CopyDialog",
  components: { MetaResource },
  props: {
    value: {
      type: Boolean,
      default: false,
    },
    data: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      form: {
        name: "",
        resourceClass: "",
        sysOidPre: "",
        swVersionPre: "",
      },
      rules: {},
      cfmBtnLoading: false,
    };
  },
  watch: {
    data: {
      handler(val) {
        val = getObject(val);
        this.form = JSON.parse(JSON.stringify(val));
      },
      immediate: true,
      deep: true,
    },
  },
  methods: {
    close() {
      this.$emit("close");
    },
    async confirm() {
      const { name, resourceClass, sysOidPre, swVersionPre } = this.form;
      const data = { name, resourceClass, sysOidPre, swVersionPre };

      this.cfmBtnLoading = true;

      try {
        const res = await ruleSvc.copy(data);

        if (res.status === 200) {
          this.$message({
            message: "复制成功",
            type: "success",
          });
          
          this.$emit("success");
        } else {
          this.$errorTip(res.message);
        }
      } catch (err) {
        console.error(err);
      }

      this.cfmBtnLoading = false;
    },
  },
};
