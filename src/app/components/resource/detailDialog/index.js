import resourceView from "@/app/resource/db/view.vue";
import resourceEdit from "@/app/resource/db/edit.vue";

export default {
  name: "ResourceDetailDialog",
  components: {
    resourceView,
    resourceEdit,
  },

  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    meta: {
      type: String,
    },
    id: {},
    label: {
      type: String,
    },
    ip: {
      type: String,
    },
  },

  data() {
    return {
      mode: "readonly",
    };
  },

  computed: {
    title() {
      const list = [];
      const title = "资源详情";
      const { label = "", ip = "" } = this;
      let subTitle = "";

      if (label) {
        subTitle = label;

        if (ip) {
          subTitle += `(${ip})`;
        }
      } else {
        subTitle = ip;
      }

      list.push(title);

      if (subTitle) {
        list.push(subTitle);
      }

      return list.join(" - ");
    },
  },

  watch: {},

  mounted() {},

  methods: {
    async close() {
      if (this.mode === "edit") {
        if (this.$refs.resourceEdit.unsaveObj[`object`]) {
          const { action } = await this.$commonHiteConfirm({
            text: "有数据未保存，要返回吗?",
          });

          if (action !== "confirm") return;
        }

        this.$refs.resourceEdit.$deleteUnwatchMap({ props: ["object"] });
      }
      this.$emit("close");
    },
    async toResourceView(row) {
      const formName = this.__getMetaForm(
        row.metaClass,
        "RESOURCE",
        "performance"
      );
      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: row.id,
      });

      if (resourceStatus === "exist") {
        this.closeIpTableDialog();
        this.$nextTick(() => {
          this.$toPage({
            name: "resourceView",
            params: { id: row.id, meta: row.metaClass },
          });
        });
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
    async toPerformanceView(row) {
      const formName = this.__getMetaForm(
        row.metaClass,
        "RESOURCE",
        "performance"
      );
      if (formName === "perf_default") {
        this.$message.warning(
          this.__getMetaLabel(row.metaClass) + "不可跳转性能详情页"
        );
        return;
      }
      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: row.id,
      });

      if (resourceStatus === "exist") {
        this.closeIpTableDialog();
        this.$nextTick(() => {
          this.$toPage({
            name: "performanceDetail",
            params: { id: row.id, meta: row.metaClass },
          });
        });
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
    edit() {
      this.mode = "edit";
    },
    save() {
      this.$refs.resourceEdit.save().then(() => {
        this.closeIpTableDialog();
      });
    },
  },
};
