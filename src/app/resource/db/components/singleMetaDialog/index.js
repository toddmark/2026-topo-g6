// 导入元数据资源组件
import resourceMeta from '@/app/components/meta/resource/index.vue'
// 导入API请求方法
import { queryLinks, deleteResource, createResource } from "../utils/request";

export default {
  name: "SingleMetaDialog", // 组件名称
  components: { resourceMeta }, // 注册子组件
  // 组件属性定义
  props: {
    // 控制对话框是否可见
    visible: {
      type: Boolean,
      default: false,
    },
    // 资源对象
    resource: {
      type: Object,
      default: () => ({}),
    },
    // 忽略的资源类型
    ignore: {
      type: String,
      default: "",
    },
    // 资源类型下拉选项
    childFilter: {
      type: String,
      default: "",
    },
  },
  // 组件数据
  data() {
    return {
      loading: false, // 加载状态
      form: {}, // 表单数据
      // 表单验证规则
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        metaClass: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      links: [], // 资源关联的链路数据
      cfmLoading: false, // 确认按钮加载状态
    };
  },
  // 监听器
  watch: {
    // 监听resource属性变化
    resource: {
      handler() {
        this.init();
      },
      immediate: true, // 立即执行一次
    },
  },
  methods: {
    /**
     * 初始化方法
     * 1. 深拷贝resource到form
     * 2. 保存原始metaClass
     * 3. 查询关联链路
     */
    async init() {
      this.form = JSON.parse(JSON.stringify(this.resource));
      this.form._originalMetaClass = this.form.metaClass; // 保存原始元数据类型
      this.form.metaClass = ""; // 设置新的元数据类型

      this.loading = true;
      await this.queryLinks(); // 查询关联链路
      this.loading = false;
    },
    /**
     * 查询资源关联的链路
     */
    async queryLinks() {
      const { success, data, message } = await queryLinks({
        resourceIds: [this.form.id], // 资源ID
        vm: this, // Vue实例上下文
      });

      if (success) {
        this.links = data; // 保存链路数据
      } else {
        this.$errorTip(`链路读取失败: ${message}`); // 错误提示
      }
    },
    /**
     * 表单验证
     * @returns {Promise<boolean>} 验证结果
     */
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => resolve(valid))
      );
    },
    /**
     * 提交表单
     * 1. 验证表单
     * 2. 删除原资源
     * 3. 创建新资源
     * 4. 更新关联链路
     */
    async submit() {
      const valid = await this.validate();

      if (!valid) return Promise.resolve();

      // 深拷贝表单和链路数据
      const form = JSON.parse(JSON.stringify(this.form));
      const links = JSON.parse(JSON.stringify(this.links));

      // 1. 删除原资源
      const dResult = await deleteResource({ resourceId: form.id });
      if (!dResult.success) {
        this.$errorTip(`删除失败: ${dResult.message}`);
        return Promise.resolve();
      }

      // 2. 准备新资源数据
      form.id = null;
      form.name = null;
      // 设置厂商信息
      form.manufacturer = this.__translateByEnum(
        "meta_2_manufacturer",
        form.metaClass
      );

      // 3. 创建新资源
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
          link.fromClass = cResult.data.metaClass;
        }

        if (link.toId == this.form.id) {
          link.toId = id;
          link.toClass = cResult.data.metaClass;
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
