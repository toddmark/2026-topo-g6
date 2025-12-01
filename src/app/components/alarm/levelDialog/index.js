import AlarmInput from "@/app/components/alarm/input";
import noticeMethodService from "@/api/monitor/noticeMethodService";

export default {
  name: "AlarmLevelDialog",
  components: {
    AlarmInput,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    data: {
      type: Object,
      default: () => ({}),
    },
    title: {
      type: String,
      default: "设置",
    },
    cfmBtnLoading: {
      type: Boolean,
      default: false,
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      form: {
        level: 0,
        noticeMethodId: null,
      },
      rules: {
      },
      // 通知方式选项
      noticeMethodOptions: [],
      requesting: false,
    };
  },
  computed: {
    finalLoading() {
      return this.loading || this.requesting;
    },
  },
  watch: {
    data: {
      handler(val) {
        this.form = JSON.parse(JSON.stringify(val));
      },
      immediate: true,
    },
  },
  created() {
    this.init();
  },
  methods: {
    async init() {
      this.requesting = true;
      await this.queryNoticeMethodOptions();
      this.requesting = false;
    },
    // 请求通知方式选项
    queryNoticeMethodOptions() {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
        noticeType: "alarm",
      };

      return noticeMethodService
        .queryConfigList(config)
        .then((res) => {
          if (res.status == 200) {
            this.noticeMethodOptions = res.data.rows.map((item) => {
              return {
                label: item.label,
                value: item.id,
              };
            });
          } else {
            this.$errorTip(res.message);
          }
        })
        .catch(() => {});
    },
    close() {
      this.$emit("close");
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => resolve(valid))
      );
    },
    async save() {
      const valid = await this.validate();

      if (!valid) return;

      const { form } = this;
      this.$emit("save", { form: JSON.parse(JSON.stringify(form)) });
    },
  },
};
