import { debounce } from "lodash";
import planDowntimeService from "@/api/systemSetting/planDowntime/planDowntimeService";

export default {
  name: "PlanDowntimeAdd",
  data() {
    return {
      formData: {
        name: "",
        time: "",
        reason: "",
      },
      rules: {
        name: [
          { required: true, message: "请输入计划停机名称", trigger: "blur" },
        ],
        time: [
          { required: true, message: "请选择开始时间", trigger: "change" },
        ],
        reason: [
          {
            required: true,
            message: "请输入停机原因",
            trigger: "blur",
          },
        ],
        status: [{ required: true, message: "请选择状态", trigger: "change" }],
      },
    };
  },
  watch: {
    "formData.name": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        if (!this.$ifAddMode(this.$route.name) ) {
          this.$updateVisitedView({
            path,
            subTitle: val,
          });
        }
      }, 300),
      immediate: true,
    },
  },
  methods: {
    /**
     * 提交表单
     */
    submitForm() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          if (this.formData.reason.length < 20) {
            this.$message({
              message: "停机原因字符数量不能小于20",
              type: "warning",
            });
            return;
          }
          const params = {
            name: this.formData.name,
            planStartTime: this.formData.time[0],
            planEndTime: this.formData.time[1],
            reason: this.formData.reason,
          };

          // 调用保存接口
          planDowntimeService
            .addShutdownPlan(params)
            .then((res) => {
              if (res.status === 200) {
                this.$message({
                  message: "保存成功",
                  type: "success",
                });
                // 返回列表页面
                this.$backPage({ to: { name: "planDowntime" }, close: true });
              } else {
                this.$errorTip("保存失败:" + res.message);
              }
            })
            .catch((err) => {
              this.$errorTip("保存失败:" + err);
            });
        }
      });
    },

    /**
     * 取消操作
     */
    cancel() {
      this.$backPage({ to: { name: "planDowntime" }, close: true });
    },
  },
};
