/**
 * 新增IP访问范围对话框组件
 * 用于添加新的IP访问范围记录
 */
import { addAccess } from "./utils/request";
import { getDefaultForm, getRules } from "./utils/config";

export default {
  name: "AddAccessDialog",
  props: {
    title: {
      type: String,
      default: "新增",
    },
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      loading: false,  // 页面加载状态
      cfmBtnLoading: false,  // 确认按钮加载状态
      form: getDefaultForm(),  // 表单数据
      rules: getRules(),  // 表单验证规则
    };
  },
  methods: {
    /**
     * 关闭对话框
     */
    close() {
      this.$emit("close");
    },
    /**
     * 表单验证
     * @returns {Promise<boolean>} 验证结果
     */
    validate() {
      return new Promise((resolve) => {
        this.$refs.form.validate(resolve);
      });
    },
    /**
     * 保存IP访问范围
     */
    async save() {
      const valid = await this.validate();

      if (!valid) return;  // 验证不通过则返回

      this.cfmBtnLoading = true;

      const data = this.form;
      const { success, message } = await addAccess({ data });

      this.cfmBtnLoading = false;

      if (success) {
        this.$success("保存成功");
        this.close();  // 保存成功后关闭对话框
      } else {
        this.$errorTip(message);  // 显示错误提示
      }
    },
  },
};
