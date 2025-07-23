import MetaResource from "@/app/components/meta/resource/index.vue";
import { queryLinks, deleteResource, createResource } from "../utils/request";

export default {
  name: "SingleMetaDialog",
  components: { MetaResource },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    resource: {
      type: Object,
      default: () => ({}),
    },
    ignore: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      loading: false,
      form: {},
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        metaClass: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      links: [],
      cfmLoading: false,
    };
  },
  watch: {
    resource: {
      handler() {
        this.init();
      },
      immediate: true,
    },
  },
  methods: {
    async init() {
      this.form = JSON.parse(JSON.stringify(this.resource));
      this.form._originalMetaClass = this.form.metaClass;
      this.form.metaClass = "hikcam";

      this.loading = true;
      await this.queryLinks();
      this.loading = false;
    },
    async queryLinks() {
      const { success, data, message } = await queryLinks({
        resourceIds: [this.form.id],
        vm: this,
      });

      if (success) {
        this.links = data;
      } else {
        this.$errorTip(`链路读取失败: ${message}`);
      }
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => resolve(valid))
      );
    },
    async submit() {
      const valid = await this.validate();

      if (!valid) return Promise.resolve();

      const form = JSON.parse(JSON.stringify(this.form));
      const links = JSON.parse(JSON.stringify(this.links));
      const dResult = await deleteResource({ resourceId: form.id });
      if (!dResult.success) {
        this.$errorTip(`删除失败: ${dResult.message}`);
        return Promise.resolve();
      }

      form.id = null;
      form.name = null;
      form.manufacturer = this.__translateByEnum(
        "meta_2_manufacturer",
        form.metaClass
      );
      const cResult = await createResource({ resource: form });
      if (!cResult.success) {
        this.$errorTip(`创建失败: ${cResult.message}`);
        return Promise.resolve();
      }

      const id = cResult.data.id;
      for (let link of links) {
        link.id = null;
        link.name = null;

        if (link.fromId == this.form.id) {
          link.fromId = id;
          link.fromClass = cResult.metaClass;
        }

        if (link.toId == this.form.id) {
          link.toId = id;
          link.toClass = cResult.metaClass;
        }

        const cLinkResult = await createResource({ resource: link });
        if (!cLinkResult.success) {
          this.$errorTip(`创建链路失败: ${cLinkResult.message}`);
          return Promise.resolve();
        }
      }

      this.$success("修改成功！");
      this.close();

      return Promise.resolve();
    },
    async confirm() {
      this.cfmLoading = true;
      await this.submit();
      this.cfmLoading = false;
    },
    close() {
      this.$emit("close");
    },
  },
};
