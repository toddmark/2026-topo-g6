<template>
  <hite-dialog
    title="考核评分配置"
    :visible.sync="visible"
    :append-to-body="false"
    width="60%"
    top="10vh"
    @close="closeDialog"
  >
    <hite-form
      :model="form"
      :rules="rules"
      label-position="right"
      label-width="100px"
      ref="form"
      class="widescreen-form"
      v-loading="loading"
    >
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="周期" prop="period">
            <hite-radio-group
              v-model="form.period"
              :options="cycleTypeOptions"
              @change="cycleTypeChange"
            >
            </hite-radio-group>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12" v-if="form.period == 'CUSTOM'">
          <hite-form-item label="范围" prop="beginTime">
            <div class="time">
              <el-date-picker
                v-model="form.beginTime"
                type="datetime"
                :picker-options="startPickerOptions"
                default-time="00:00:00"
                format="yyyy-MM-dd HH:mm:ss"
                value-format="yyyy-MM-dd HH:mm:ss"
                placeholder="开始时间"
                class="time-picker"
              >
              </el-date-picker>
              <div class="separator">至</div>
              <el-date-picker
                v-model="form.endTime"
                type="datetime"
                :picker-options="endPickerOptions"
                default-time="23:59:59"
                format="yyyy-MM-dd HH:mm:ss"
                value-format="yyyy-MM-dd HH:mm:ss"
                placeholder="结束时间"
                class="time-picker"
              >
              </el-date-picker>
            </div>
          </hite-form-item>
        </hite-col>

        <hite-col :span="24">
          <hite-form-item label="评分" prop="period">
            <hite-static-table
              :config="boardTableConfig"
              :value="boardTablePage"
            >
              <template slot-scope="scope" slot="row">
                <div v-if="scope.column.name == 'score'">
                  <hite-input-number
                    controls-position="right"
                    v-model="scope.row.score"
                    :min="0"
                    :max="scope.row.fullScore"
                    :step="0.1"
                  ></hite-input-number>
                </div>
              </template>
            </hite-static-table>
          </hite-form-item>
        </hite-col>
      </hite-row>
    </hite-form>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="closeDialog">取消</hite-button>
      <hite-button @click="confirmDialog">确认</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
import { getBoardSettings, setBoardSettings } from "@/api/customized/zjm";

export default {
  name: "HportalConfigDialog",
  watch: {
    visible(newVal) {
      if (newVal) {
        getBoardSettings().then((res) => {
          if (res.status === 200) {
            const { indicatorMap, period, beginTime, endTime } = res.data;
            this.form.period = period;
            this.form.beginTime = new Date(beginTime);
            this.form.endTime = new Date(endTime);

            this.boardTablePage = Object.keys(indicatorMap).map((item) => {
              return {
                key: item,
                label: indicatorMap[item].label,
                fullScore: indicatorMap[item].fullScore,
                score:
                  indicatorMap[item].score === null
                    ? undefined
                    : indicatorMap[item].score,
              };
            });

            this.loading = false;
          } else {
            this.$errorTip(res.message);
          }
        });
      }
    },
  },

  data() {
    const checkbeginTime = (rule, value, callback) => {
      if (value == null || value === "") {
        callback(new Error("请选择开始时间"));
      } else if (this.form.endTime == null || this.form.endTime === "") {
        callback(new Error("请选择结束时间"));
      } else {
        callback();
      }
    };
    return {
      cycleTypeOptions: [
        {
          label: "日",
          value: "DAY",
        },
        {
          label: "周",
          value: "WEEK",
        },
        {
          label: "月",
          value: "MONTH",
        },
        {
          label: "自定义",
          value: "CUSTOM",
        },
      ],
      visible: false,
      rules: {
        name: [{ required: true, message: "不能为空", trigger: "blur" }],
        reportTemplateId: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        mode: [{ required: true, message: "不能为空", trigger: "change" }],
        period: [{ required: true, message: "不能为空", trigger: "change" }],
        beginTime: [
          { validator: checkbeginTime, required: true, trigger: "change" },
        ],
        noticeMethodId: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
      },
      form: {
        period: "DAY",
        beginTime: "",
        endTime: "",
        indicatorMap: {},
      },
      startPickerOptions: {
        disabledDate: (time) => {
          return (
            time.getTime() >
            new Date(
              this.__formatTime(this.form.endTime, "yyyy-MM-DD") + " 00:00:00"
            ).getTime()
          );
        },
      },
      endPickerOptions: {
        disabledDate: (time) => {
          return (
            time.getTime() <
            new Date(
              this.__formatTime(this.form.beginTime, "yyyy-MM-DD") + " 00:00:00"
            ).getTime()
          );
        },
      },

      boardTableConfig: {
        selectMode: false,
        columns: [
          { name: "label", label: "指标项标识", width: 120 },
          { name: "fullScore", label: "分值", type: "meta", width: 80 },
          { name: "score", label: "得分", type: "template", width: 100 },
        ],
      },
      boardTablePage: [],
      loading: true,
    };
  },

  mounted() {},

  methods: {
    confirmDialog() {
      this.$refs.form.validate((validate) => {
        if (!validate) {
          if (
            this.form.cycleType == "CUSTOM" &&
            new Date(this.form.beginTime).getTime() >=
              new Date(this.form.endTime).getTime()
          ) {
            this.$message({
              message: "自定义开始时间不能晚于或等于结束时间",
              type: "warning",
            });
            return;
          }
          return;
        }
        this.boardTablePage.forEach((item) => {
          this.form.indicatorMap[item.key] = {
            score: item.score ?? null,
          };
        });
        setBoardSettings(this.form).then((res) => {
          if (res.status === 200) {
            this.$success("保存成功");
            this.visible = false;
            this.$emit("change");
          }
        });
      });
    },
    closeDialog() {
      this.visible = false;
    },

    cycleTypeChange(val) {
      this.form.beginTime = "";
      this.form.endTime = "";
    },
  },
};
</script>
<style lang="scss" scoped>
.widescreen-form {
  padding-top: 15px;
  .time {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    .time-picker {
      flex: 1;
    }
    ::v-deep {
      .el-input__prefix {
        line-height: 32px;
      }
    }
    .separator {
      color: var(--basic-font-color);
      padding-left: 2px;
      padding-right: 2px;
    }
  }
}
</style>
