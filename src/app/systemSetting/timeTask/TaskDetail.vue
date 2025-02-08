<template>
  <div class="container task-detail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button
          v-if="ifDetailMode()"
          permission="sso:timeTask:edit"
          @click="edit"
          >编辑</hite-button
        >
        <hite-button
          v-if="ifEditMode() || ifAddMode()"
          @click="save"
          :disabled="JSON.stringify(form) === initialData"
          >保存</hite-button
        >
        <hite-button v-if="ifEditMode()" @click="addNewOne">新增</hite-button>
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
                    <hite-form-item label="名称" prop="label">
                      <hite-input
                        v-model="form.label"
                        placeholder="请输入"
                        :maxlength="20"
                        :disabled="ifDetailMode()"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <!-- <hite-col :span="12">
                    <hite-form-item label="分类">
                      <hite-input
                        v-model="form.type"
                        :disabled="ifDetailMode()"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col> -->

                  <hite-col :span="12">
                    <hite-form-item label="任务状态" key="status">
                      <el-switch
                        :disabled="ifDetailMode()"
                        v-model="form.status"
                      ></el-switch>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="12">
                    <hite-form-item label="采集器" key="samplingId">
                      <sampling-select
                        :disabled="ifDetailMode()"
                        v-model="form.samplingAppId"
                      ></sampling-select>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <hite-input
                        v-model="form.description"
                        type="textarea"
                        placeholder="请输入"
                        :disabled="ifDetailMode()"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="周期" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="周期" prop="cron">
                      <hite-input v-model="form.cron" @blur="checkCron" />
                    </hite-form-item>
                  </hite-col>
                  <hite-col v-if="ifEditMode() || ifAddMode()" :span="3">
                    <hite-button @click="cronDialog = true">设置</hite-button>
                  </hite-col>
                  <!-- <hite-col :span="3">
                    <hite-button>快速选择</hite-button>
                  </hite-col> -->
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
                          >新增</el-button
                        >
                        <el-button @click="batchDeleteAction" type="text"
                          >删除</el-button
                        >
                      </div>
                      <hite-static-table
                        ref="actionListTable"
                        :searchBar="false"
                        v-model="form.actionList"
                        :config="actionsTableConfig"
                      >
                        <template v-slot:row="data">
                          <div v-if="data.column.name === 'param'">
                            <span v-if="data.row.type === 'tool'">
                              {{ data.row.param }}
                            </span>
                            <span v-if="data.row.type === 'delay'"
                              >等待{{ data.row.waitInSecond }}秒</span
                            >
                          </div>
                        </template>
                      </hite-static-table>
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
      title="动作"
      :visible.sync="dialogActionVisible"
      width="1000px"
      height="80%"
      @close="dialogActionVisible = false"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-form
            :model="dialogForm"
            :rules="actionRules"
            label-position="right"
            label-width="100px"
            ref="actionForm"
          >
            <hite-collapse>
              <hite-collapse-item title="基本信息" name="1">
                <hite-row class="time-task-detail-dialog-content">
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="label">
                      <hite-input v-model="dialogForm.label" />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="类型" prop="type">
                      <hite-select
                        v-model="dialogForm.type"
                        enum="task_action_type"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                    <hite-form-item label="工具类型" prop="subType">
                      <hite-select
                        v-model="dialogForm.subType"
                        enum="task_action_sub_type"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </hite-collapse-item>
              <hite-collapse-item title="参数信息" name="2">
                <hite-row class="time-task-detail-dialog-content">
                  <hite-row :span="24" :gutter="20" style="margin-right: 25px">
                    <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                      <hite-form-item
                        label="IP地址"
                        prop="param.ipAddress"
                        key="ipAddress"
                      >
                        <ip-picker
                          v-model="dialogForm.param.ipAddress"
                          :meta="'Resource'"
                          :readonlys="[false, false, false, false]"
                        />
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                      <hite-form-item label="端口" prop="param.port" key="port">
                        <el-input-number
                          v-model="dialogForm.param.port"
                          :min="1"
                          :max="999999"
                          :controls="false"
                          placeholder="请输入"
                          style="width: 100%"
                        />
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                      <hite-form-item
                        label="用户名"
                        prop="param.username"
                        key="username"
                      >
                        <hite-input
                          v-model="dialogForm.param.username"
                          placeholder="请输入"
                          :maxlength="50"
                        ></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                      <hite-form-item
                        label="密码"
                        prop="param.password"
                        key="password"
                      >
                        <hite-input-password
                          v-model="dialogForm.param.password"
                          type="password"
                          placeholder="请输入"
                          :maxlength="255"
                        ></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                      <hite-form-item
                        label="数据库"
                        prop="param.database"
                        key="database"
                      >
                        <hite-input
                          v-model="dialogForm.param.database"
                          placeholder="请输入"
                          maxlength="50"
                        />
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                      <hite-form-item
                        label="数据库类型"
                        prop="param.resource"
                        key="resource"
                      >
                        <hite-select
                          v-model="dialogForm.param.resource"
                          enum="credential_jdbc_type"
                          :first="true"
                        ></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-if="dialogForm.type === 'delay'" :span="12">
                      <hite-form-item
                        label="等待时间(秒)"
                        key="waitInSecond"
                        prop="notEmpty"
                      >
                        <hite-input-number
                          :min="0"
                          controls-position="right"
                          v-model="dialogForm.waitInSecond"
                        ></hite-input-number>
                      </hite-form-item>
                    </hite-col>

                    <hite-col v-if="dialogForm.type === 'tool'" :span="24">
                      <hite-form-item label="sql" key="sql" prop="param.sql">
                        <hite-input
                          type="textarea"
                          v-model="dialogForm.param.sql"
                        ></hite-input>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                </hite-row>
              </hite-collapse-item>
            </hite-collapse>
          </hite-form>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogActionVisible = false"
          >取消</hite-button
        >
        <hite-button @click="confirmDialogAction">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="cron表达式" :visible.sync="cronDialog">
      <vcrontab
        @hide="cronDialog = false"
        @fill="changeCron"
        :expression="form.cron"
        class="cron-tab"
      ></vcrontab>
    </hite-dialog>
  </div>
</template>

<script>
import ipPicker from "@/app/components/ip-picker/index.vue";
import vcrontab from "@/components/element-admin/Crontab";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import timeTaskService from "@/api/systemSetting/timetTask/timeTaskService";
import form from "@/app/components/discover/form";

export default {
  name: "TimeTaskDetail",
  components: {
    ipPicker,
    vcrontab,
    samplingSelect,
  },

  data() {
    return {
      actionsTableConfig: {
        selectMode: "multi",
        propHeight: 300,
        columns: [
          {
            name: "label",
            label: "名称",
            width: 120,
          },
          {
            name: "type",
            label: "类型",
            type: "enum",
            enum: "task_action_type",
            width: 120,
          },
          {
            name: "param",
            type: "template",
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
              icon: "edit",
              act: this.editActionOperate,
            },
            {
              name: "del",
              label: "删除",
              icon: "delete",
              act: this.delActionOperate,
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
        cron: "0 * * * * ?",
        cronDescription: "",
        id: null,
        actionList: [],
        samplingAppId: "",
        status: true,
      },
      dialogForm: {
        waitInSecond: "",
        param: {},
      },
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        mode: [{ required: true, message: "不能为空", trigger: "change" }],
        cron: [{ required: true, message: "不能为空", trigger: "change" }],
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
      cronDialog: false,
      actionRules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        type: [{ required: true, message: "不能为空", trigger: "change" }],
        subType: [{ required: true, message: "不能为空", trigger: "change" }],
        waitInSecond: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        "param.ipAddress": [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        "param.port": [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        "param.username": [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        "param.password": [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        "param.database": [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        "param.sql": [
          { required: true, message: "不能为空", trigger: "change" },
        ],
      },
      lastCron: "",
    };
  },

  // watch: {
  //   "form.cron": {
  //     handler(val, oldVal) {
  //       const cronReg = /^\s*($|#|\w+\s*=|(\?|\*|(?:[0-5]?\d)(?:(?:-|\/|\,)(?:[0-5]?\d))?(?:,(?:[0-5]?\d)(?:(?:-|\/|\,)(?:[0-5]?\d))?)*)\s+(\?|\*|(?:[0-5]?\d)(?:(?:-|\/|\,)(?:[0-5]?\d))?(?:,(?:[0-5]?\d)(?:(?:-|\/|\,)(?:[0-5]?\d))?)*)\s+(\?|\*|(?:[01]?\d|2[0-3])(?:(?:-|\/|\,)(?:[01]?\d|2[0-3]))?(?:,(?:[01]?\d|2[0-3])(?:(?:-|\/|\,)(?:[01]?\d|2[0-3]))?)*)\s+(\?|\*|(?:0?[1-9]|[12]\d|3[01])(?:(?:-|\/|\,)(?:0?[1-9]|[12]\d|3[01]))?(?:,(?:0?[1-9]|[12]\d|3[01])(?:(?:-|\/|\,)(?:0?[1-9]|[12]\d|3[01]))?)*)\s+(\?|\*|(?:[1-9]|1[012])(?:(?:-|\/|\,)(?:[1-9]|1[012]))?(?:L|W)?(?:,(?:[1-9]|1[012])(?:(?:-|\/|\,)(?:[1-9]|1[012]))?(?:L|W)?)*|\?|\*|(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(?:(?:-)(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC))?(?:,(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(?:(?:-)(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC))?)*)\s+(\?|\*|(?:[0-6])(?:(?:-|\/|\,|#)(?:[0-6]))?(?:L)?(?:,(?:[0-6])(?:(?:-|\/|\,|#)(?:[0-6]))?(?:L)?)*|\?|\*|(?:MON|TUE|WED|THU|FRI|SAT|SUN)(?:(?:-)(?:MON|TUE|WED|THU|FRI|SAT|SUN))?(?:,(?:MON|TUE|WED|THU|FRI|SAT|SUN)(?:(?:-)(?:MON|TUE|WED|THU|FRI|SAT|SUN))?)*)(|\s)+(\?|\*|(?:|\d{4})(?:(?:-|\/|\,)(?:|\d{4}))?(?:,(?:|\d{4})(?:(?:-|\/|\,)(?:|\d{4}))?)*))$/;
  //       console.log("val", cronReg.test(val));
  //       if(cronReg.test(val)) {
  //         this.form.cron = val;
  //       } else {
  //         this.form.cron = oldVal;
  //       }
  //     },
  //   },
  // },

  created() {
    if (this.$route.params.id) {
      const taskId = this.$route.params.id;
      timeTaskService.getTaskPlan(taskId).then((res) => {
        if (res.status === 200) {
          this.form = res.data;
          if (this.form.cron) {
            this.lastCron = this.form.cron;
          }
          this.initialData = JSON.stringify(this.form);
        }
      });
    }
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

    save() {
      this.initialData = JSON.stringify(this.form);
      if (this.ifEditMode()) {
        timeTaskService.updateTaskPlan(this.form.id, this.form).then((res) => {
          if (res.status === 200) {
            this.$success(res.message);
          } else {
            this.$errorTip(res.message);
          }
        });
      } else {
        timeTaskService.addTaskPlan(this.form).then((res) => {
          if (res.status === 200) {
            this.$success(res.message);
          } else {
            this.$errorTip(res.message);
          }
        });
      }
    },
    edit() {
      this.$toPage(
        {
          name: "timeTaskEdit",
          params: {
            id: this.form.id,
          },
        },
        true
      );
    },

    addNewOne() {
      this.$toPage({
        name: "timeTaskAdd",
      });
    },

    addAction() {
      this.dialogActionVisible = true;
    },

    batchDeleteAction() {
      let selection = this.$refs.actionListTable.getSelection();
      const ids = selection.map((item) => item.id || item.tempId);
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }

      this.form.actionList = this.form.actionList.filter(
        (item) => !ids.includes(item.id) && !ids.includes(item.tempId)
      );
    },

    confirmDialogAction() {
      this.$refs.actionForm.validate((valid) => {
        if (valid) {
          if (this.dialogForm.id || this.dialogForm.tempId) {
            // edit
            this.form.actionList = this.form.actionList.map((item) => {
              if (
                item.id === this.dialogForm.id ||
                item.id === this.dialogForm.tempId
              ) {
                return this.dialogForm;
              }
              return item;
            });
          } else {
            // add
            this.form.actionList.push({
              ...this.dialogForm,
              tempId: Math.random().toString(36).substring(7),
            });
          }
          this.dialogActionVisible = false;
          this.dialogForm = { param: {} };
        }
      });
    },

    changeCron(val) {
      this.form.cron = val;
    },
    editActionOperate(row) {
      this.dialogActionVisible = true;
      this.dialogForm = { ...row, param: { ...row.param } };
    },
    delActionOperate(row, index) {
      this.form.actionList.splice(index, 1);
    },
    checkCron() {
      const cronReg = /^\s*($|#|\w+\s*=|(\?|\*|(?:[0-5]?\d)(?:(?:-|\/|\,)(?:[0-5]?\d))?(?:,(?:[0-5]?\d)(?:(?:-|\/|\,)(?:[0-5]?\d))?)*)\s+(\?|\*|(?:[0-5]?\d)(?:(?:-|\/|\,)(?:[0-5]?\d))?(?:,(?:[0-5]?\d)(?:(?:-|\/|\,)(?:[0-5]?\d))?)*)\s+(\?|\*|(?:[01]?\d|2[0-3])(?:(?:-|\/|\,)(?:[01]?\d|2[0-3]))?(?:,(?:[01]?\d|2[0-3])(?:(?:-|\/|\,)(?:[01]?\d|2[0-3]))?)*)\s+(\?|\*|(?:0?[1-9]|[12]\d|3[01])(?:(?:-|\/|\,)(?:0?[1-9]|[12]\d|3[01]))?(?:,(?:0?[1-9]|[12]\d|3[01])(?:(?:-|\/|\,)(?:0?[1-9]|[12]\d|3[01]))?)*)\s+(\?|\*|(?:[1-9]|1[012])(?:(?:-|\/|\,)(?:[1-9]|1[012]))?(?:L|W)?(?:,(?:[1-9]|1[012])(?:(?:-|\/|\,)(?:[1-9]|1[012]))?(?:L|W)?)*|\?|\*|(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(?:(?:-)(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC))?(?:,(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(?:(?:-)(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC))?)*)\s+(\?|\*|(?:[0-6])(?:(?:-|\/|\,|#)(?:[0-6]))?(?:L)?(?:,(?:[0-6])(?:(?:-|\/|\,|#)(?:[0-6]))?(?:L)?)*|\?|\*|(?:MON|TUE|WED|THU|FRI|SAT|SUN)(?:(?:-)(?:MON|TUE|WED|THU|FRI|SAT|SUN))?(?:,(?:MON|TUE|WED|THU|FRI|SAT|SUN)(?:(?:-)(?:MON|TUE|WED|THU|FRI|SAT|SUN))?)*)(|\s)+(\?|\*|(?:|\d{4})(?:(?:-|\/|\,)(?:|\d{4}))?(?:,(?:|\d{4})(?:(?:-|\/|\,)(?:|\d{4}))?)*))$/;
      console.log("val", cronReg.test(this.form.cron), this.form.cron);
      if (cronReg.test(this.form.cron)) {
        this.form.cron = this.form.cron;
        this.lastCron = this.form.cron;
      } else {
        this.form.cron = this.lastCron;
      }
    },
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

<style lang="scss">
.time-task-detail-dialog-content {
  padding-top: 15px;
}
</style>
