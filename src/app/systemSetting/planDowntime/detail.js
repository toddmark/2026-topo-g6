import {debounce} from "lodash";
import planDowntimeService from "@/api/systemSetting/planDowntime/planDowntimeService";

export default {
  name: "PlanDowntimeAdd",
  data() {
    return {
      formData: {
        name: "",
        startTime: "",
        endTime: "",
        reason: "",
        status: "1",
      },
      rules: {
        name: [
          { required: true, message: "请输入计划停机名称", trigger: "blur" },
        ],
        startTime: [
          { required: true, message: "请选择开始时间", trigger: "change" },
        ],
        endTime: [
          { required: true, message: "请选择结束时间", trigger: "change" },
        ],
        reason: [
          { required: true, message: "请输入停机原因", trigger: "blur" },
        ],
        status: [{ required: true, message: "请选择状态", trigger: "change" }],
      },
    };
  },
  watch: {
    "formData.name": {
      handler: debounce(function (val) {
        const {path} = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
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
          // 构造计划时段字段
          this.formData.planPeriod = `${this.formData.startTime} ~ ${this.formData.endTime}`;

          // 调用保存接口
          planDowntimeService
            .savePlanDowntime(this.formData)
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
