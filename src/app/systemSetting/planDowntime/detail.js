import { debounce } from "lodash";
import planDowntimeService from "@/api/systemSetting/planDowntime/planDowntimeService";

export default {
  name: "PlanDowntimeAdd",

  mounted() {
    if (this.$route.params.id) {
      this.getDetail();
    }
  },
  data() {
    return {
      pickerOptions: {
        disabledDate(time) {
          const todayEnd = new Date();
          todayEnd.setHours(0, 0, 0, 0); // 设置为当天最后一刻
          return time.getTime() < todayEnd.getTime();
        },
      },
      form: {
        name: "",
        time: "",
        reason: "",
        status: "",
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
    "form.name": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        if (!this.$ifAddMode(this.$route.name)) {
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
    ifAddMode() {
      return this.$ifAddMode(this.$route.name);
    },
    ifDetailMode() {
      return this.$ifDetailMode(this.$route.name);
    },
    canBeEdit() {
      return this.form.status === 0;
    },
    ifEditMode() {
      return this.$ifEditMode(this.$route.name);
    },
    /**
     * 提交表单
     */
    submitForm() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          if (this.form.reason.length < 20) {
            this.$message({
              message: "停机原因字符数量不能小于20",
              type: "warning",
            });
            return;
          }
          const params = {
            name: this.form.name,
            planStartTime: this.form.time[0],
            planEndTime: this.form.time[1],
            reason: this.form.reason,
          };

          // 调用保存接口
          if (this.ifAddMode()) {
            this.saveAdd(params);
          }
          if (this.ifEditMode()) {
            this.saveEdit(params);
          }
        }
      });
    },

    saveAdd(params) {
      planDowntimeService
        .addShutdownPlan(params)
        .then((res) => {
          if (res.status === 200) {
            this.$message({
              message: "保存成功",
              type: "success",
            });
            this.$toPage(
              {
                name: "planDowntime",
                params: {
                  id: res.data.id,
                },
              },
              true
            );
          } else {
            this.$errorTip("保存失败:" + res.message);
          }
        })
        .catch((err) => {
          this.$errorTip("保存失败:" + err);
        });
    },
    saveEdit(params) {
      planDowntimeService
        .updateShutdownPlan(this.$route.params.id, params)
        .then((res) => {
          if (res.status === 200) {
            this.unsave = false;
            this.$message({
              message: "保存成功",
              type: "success",
            });
            // this.$toPage(
            //   {
            //     name: "planDowntimeDetail",
            //     params: {
            //       id: this.$route.params.id,
            //     },
            //   },
            //   true
            // );
          } else {
            this.$errorTip("保存失败:" + res.message);
          }
        })
        .catch((err) => {
          this.$errorTip("保存失败:" + err);
        });
    },

    /**
     * 取消操作
     */
    cancel() {
      this.$toPage({ name: "planDowntime"}, true);
    },
    getDetail() {
      planDowntimeService
        .getShutdownPlanDetail(this.$route.params.id)
        .then((res) => {
          if (res.status === 200) {
            this.unsave = false;
            const { name, planStartTime, planEndTime, reason, status } = res.data;
            this.form.name = name;
            this.form.time = [
              this.__formatTime(planStartTime),
              this.__formatTime(planEndTime),
            ];
            this.form.reason = reason;
            this.form.status = status;
            this.$watchPropsChange(['form'] )
          }
        });
    },
    goToEdit() {
      this.$toPage(
        {
          name: "planDowntimeEdit",
          params: {
            id: this.$route.params.id,
          },
        },
        true
      );
    },
  },
};
