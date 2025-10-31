/**
 * 单个访问范围白名单新增对话框组件
 * 用于为单个IP访问范围添加白名单IP地址
 */
import { getArray } from "@/utils/index";
import { updateWhiteList } from "../singleWhiteListDialog/utils/request";
import { getDefaultForm, getRules } from "./utils/config";

export default {
  name: "SingleWhiteAddDialog",
  props: {
    title: {
      type: String,
      default: "新增白名单",
    },
    visible: {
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
      form: getDefaultForm(),  // 表单数据
      rules: getRules(),  // 验证规则
      confirmLoading: false,  // 确认按钮加载状态
    };
  },
  computed: {
    /**
     * 可选的IP列表
     * 过滤掉已在白名单中的IP
     * @returns {Array} 可选IP列表
     */
    options() {
      const totalIpList = getArray(this.data.totalIpList);
      const whiteList = getArray(this.data.whiteList).map((item) => item.ip);

      // 过滤掉已在白名单中的IP
      return totalIpList.filter((ip) => !whiteList.includes(ip));
    },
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
     * 保存白名单
     */
    async save() {
      const valid = await this.validate();
      if (!valid) return;  // 验证不通过则返回

      const { ips } = this.form;

      // 添加到白名单
      const newWhiteList = [
        ...this.data.whiteList,
        ...ips.map((ip) => ({ ip })),
      ];

      this.confirmLoading = true;

      const { id } = this.data;
      // 构建请求数据
      const reqData = {
        id,
        whiteList: newWhiteList.map((item) => item.ip),
        vm: this,
      };

      const {
        success,
        message,
        whiteList: updatedWhiteList,
      } = await updateWhiteList(reqData);

      this.confirmLoading = false;

      if (!success) {
        this.$errorTip(message);
        return;
      }

      // 触发添加成功事件
      this.$emit("add-success", {
        newWhiteList: updatedWhiteList.map((ip) => ({ ip })),
      });
      this.close();
    },
  },
};
