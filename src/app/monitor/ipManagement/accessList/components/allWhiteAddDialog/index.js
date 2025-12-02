/**
 * 全局白名单新增对话框组件
 * 用于批量添加IP到全局白名单
 */
import { addIpAccessToAll } from "./utils/request";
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
      form: getDefaultForm(),  // 表单数据
      rules: getRules(),  // 验证规则
      cfmBtnLoading: false,  // 确认按钮加载状态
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
     * 保存全局白名单
     */
    async save() {
      const valid = await this.validate();

      if (!valid) return;  // 验证不通过则返回

      const { ips } = this.form;

      this.cfmBtnLoading = true;

      const { success, message } = await addIpAccessToAll({ ipList: ips });

      this.cfmBtnLoading = false;

      if (success) {
        this.$success("保存成功");
        this.$emit("add-success");  // 触发添加成功事件
        this.close();
      } else {
        this.$errorTip(message);  // 显示错误提示
      }
    },
  },
};
