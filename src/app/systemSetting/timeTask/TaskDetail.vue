<template>
  <div class="container task-detail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button @click="save">保存</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="100px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="name">
                      <hite-input
                        v-model="form.label"
                        placeholder="请输入"
                        :maxlength="200"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="分类">
                      <hite-select
                        v-model="form.flag"
                        enum="task_action_sub_type"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>

                <hite-row>
                  <hite-form-item label="描述" prop="description">
                    <hite-input
                      v-model="form.description"
                      type="textarea"
                      placeholder="请输入"
                    ></hite-input>
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="报表周期" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="周期" prop="cycleType">
                      <hite-radio-group
                        v-model="form.cycleType"
                        :options="cycleTypeOptions"
                        @change="cycleTypeChange"
                      >
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.cycleType == 'custom'">
                    <hite-form-item label="范围" prop="startTime">
                      <div class="time">
                        <el-date-picker
                          v-model="form.startTime"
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
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="动作" name="3">
              <main class="content">
                <hite-row>
                  <hite-col>
                    <hite-form-item label="动作">
                      <div v-if="!ifDetailMode()" class="btns">
                        <el-button type="text" @click="addAction"
                          >增加</el-button
                        >
                        <el-button @click="batchDeleteAction" type="text"
                          >删除</el-button
                        >
                        <hite-main-table
                          :searchBar="false"
                          :value="form.actionList"
                          :config="actionsTableConfig"
                        >
                        </hite-main-table>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog
      title="动作编辑"
      :visible.sync="dialogActionVisible"
      width="1275px"
      height="80%"
      @close="dialogActionVisible = false"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-model="tableConfig" :page="page">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogActionVisible = false"
          >取消</hite-button
        >
        <hite-button @click="confirmDialogAction">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
export default {
  name: "TimeTaskDetail",
  data() {
    const checkStartTime = (rule, value, callback) => {
      if (value == null || value === "") {
        callback(new Error("请选择开始时间"));
      } else if (this.form.endTime == null || this.form.endTime === "") {
        callback(new Error("请选择结束时间"));
      } else {
        callback();
      }
    };
    return {
      actionsTableConfig: {
        selectMode: "multi",
        columns: [
          {
            name: "label",
            label: "名称",
            width: 120,
            type: "router",
            router: { name: "timeTaskView", params: "id" },
          },
          {
            name: "type",
            label: "类型",
            width: 120,
          },
          {
            name: "param",
            label: "参数",
            width: 120,
          },
        ],
        operation: {
          width: 150,
          actions: [
            {
              name: "edit",
              label: "编辑",
              icon: "gen-report",
              act: this.execReportRule,
            },
            {
              name: "del",
              label: "删除",
              icon: "gen-report",
              act: this.execReportRule,
            },
          ],
        },
      },
      key: "",
      id: null,
      form: {
        label: "",
        createdBy: "",
        createdTime: "",
        cycleType: "day",
        category: "",
        flag: "1",
        enable: "1",
        id: 0,
        lastTime: "",
        mode: "1",
        // startDay: null,
        startTime: "",
        // endDay: null,
        endTime: "",
        reportTemplateId: null,
        status: "",
        description: "",
        updatedBy: "",
        updatedTime: "",
        noticeMethodId: null,
        params: {},
        paramsList: [],
      },
      rules: {
        name: [{ required: true, message: "不能为空", trigger: "blur" }],
        reportTemplateId: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        mode: [{ required: true, message: "不能为空", trigger: "change" }],
        cycleType: [{ required: true, message: "不能为空", trigger: "change" }],
        startTime: [
          { validator: checkStartTime, required: true, trigger: "change" },
        ],
        noticeMethodId: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
      },
      rulesParam: {
        name: [{ required: true, message: "不能为空", trigger: "blur" }],
        reportTemplateId: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        mode: [{ required: true, message: "不能为空", trigger: "change" }],
        cycleType: [{ required: true, message: "不能为空", trigger: "change" }],
        startTime: [
          { validator: checkStartTime, required: true, trigger: "change" },
        ],
        noticeMethodId: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
      },
      dialogActionVisible: false,
      reportTemplateName: "",
      tableConfig: {
        selectMode: "single",
        refresh: {
          topics: "report_template_change",
        },
        columns: [
          { name: "name", label: "模板名称", width: 120 },
          { name: "version", label: "模板版本", width: 80 },
          { name: "description", label: "描述", width: 150, sortable: false },
          {
            name: "flag",
            label: "标记",
            type: "enum",
            enum: "system_flag",
            width: 80,
            widthFixed: true,
          },
          {
            name: "updatedTime",
            label: "更新时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
        ],
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      selectedTemplate: null,
      initialData: null,
      cycleTypeOptions: [
        {
          label: "日",
          value: "day",
        },
        {
          label: "周",
          value: "week",
        },
        {
          label: "月",
          value: "month",
        },
        {
          label: "自定义",
          value: "custom",
        },
      ],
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
              this.__formatTime(this.form.startTime, "yyyy-MM-DD") + " 00:00:00"
            ).getTime()
          );
        },
      },
      childFilter: {},
      filters: {},
      noticeMethodOption: [],
      showParams: true,
      paramRelations: [],
    };
  },

  mounted() {},

  methods: {
    // 是否是新增模式
    ifAddMode() {
      return this.$route.name?.includes("Add");
    },
    // 是否是编辑模式
    ifEditMode() {
      return this.$route.name?.includes("Edit");
    },
    // 是否是详情只读模式
    ifDetailMode() {
      return this.$route.name?.includes("View");
    },
    goback() {
      if (JSON.stringify(this.form) !== this.initialData) {
        this.$hiteConfirm("有数据未保存，要返回吗?", "提示", {
          confirmButtonText: "继续",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            this.$backPage({
              to: {
                name: "timeTask",
              },
              close: true,
            });
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      } else {
        this.$backPage({
          to: {
            name: "timeTask",
          },
          close: true,
        });
      }
    },
    save() {},
    cycleTypeChange(val) {
      if (val == "week" || val == "month") {
        // this.form.startDay = 1
        // if(val == 'week') {
        //   this.form.endDay = 7
        // } else {
        //   this.form.endDay = 31
        // }
        this.form.startTime = "";
        this.form.endTime = "";
      } else {
        // this.form.startDay = null
        // this.form.endDay = null
        this.form.startTime = "";
        this.form.endTime = "";
      }
    },
    addAction() {},
    batchDeleteAction() {},
    confirmDialogAction() {},
  },
};
</script>

<style lang="scss" scoped>
.task-detail-container {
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

.btns {
  padding: 3px 12px;
  font-size: 0;
}
</style>
