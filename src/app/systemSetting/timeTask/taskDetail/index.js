
import { debounce } from "lodash";
import ipPicker from "@/app/components/ip-picker/index.vue";
import vcrontab from "@/components/element-admin/Crontab";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import timeTaskService from "@/api/systemSetting/timeTask/timeTaskService";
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
        // propHeight: 300,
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
        actionList: [{ required: true, message: "不能为空", trigger: "change" }],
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

  watch: {
    "form.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },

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


  mounted() {
    if (this.ifDetailMode()) {
      this.actionsTableConfig.operation = {};
    }
  },

  methods: {
    routeName() {
      return this.$route.name || "";
    },
    // 是否是新增模式
    ifAddMode() {
      return this.routeName().includes("Add");
    },
    // 是否是编辑模式
    ifEditMode() {
      return this.routeName().includes("Edit");
    },
    // 是否是详情只读模式
    ifDetailMode() {
      return this.routeName().includes("View");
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
      this.$refs.form.validate((valid) => {
        if (valid) {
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
                this.$toPage({
                  name: 'timeTaskEdit',
                  params: {
                    id: res.data.id
                  }
                }, true)
              } else {
                this.$errorTip(res.message);
              }
            });
          }
        }
      });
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
      const cronReg = /^\s*($|#|\w+\s*=|(\?|\*|(?:[0-5]?\d)(?:(?:-|\/|\,)(?:[0-5]?\d))?(?:,(?:[0-5]?\d)(?:(?:-|\/|\,)(?:[0-5]?\d))?)*)\s+(\?|\*|(?:[01]?\d|2[0-3])(?:(?:-|\/|\,)(?:[01]?\d|2[0-3]))?(?:,(?:[01]?\d|2[0-3])(?:(?:-|\/|\,)(?:[01]?\d|2[0-3]))?)*)\s+(\?|\*|(?:0?[1-9]|[12]\d|3[01])(?:(?:-|\/|\,)(?:0?[1-9]|[12]\d|3[01]))?(?:,(?:0?[1-9]|[12]\d|3[01])(?:(?:-|\/|\,)(?:0?[1-9]|[12]\d|3[01]))?)*)\s+(\?|\*|(?:[1-9]|1[012])(?:(?:-|\/|\,)(?:[1-9]|1[012]))?(?:L|W)?(?:,(?:[1-9]|1[012])(?:(?:-|\/|\,)(?:[1-9]|1[012]))?(?:L|W)?)*|\?|\*|(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(?:(?:-)(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC))?(?:,(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(?:(?:-)(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC))?)*)\s+(\?|\*|(?:[0-6])(?:(?:-|\/|\,|#)(?:[0-6]))?(?:L)?(?:,(?:[0-6])(?:(?:-|\/|\,|#)(?:[0-6]))?(?:L)?)*|\?|\*|(?:MON|TUE|WED|THU|FRI|SAT|SUN)(?:(?:-)(?:MON|TUE|WED|THU|FRI|SAT|SUN))?(?:,(?:MON|TUE|WED|THU|FRI|SAT|SUN)(?:(?:-)(?:MON|TUE|WED|THU|FRI|SAT|SUN))?)*)(|\s)+(\?|\*|(?:|\d{4})(?:(?:-|\/|\,)(?:|\d{4}))?(?:,(?:|\d{4})(?:(?:-|\/|\,)(?:|\d{4}))?)*))$/;
      if (cronReg.test(this.form.cron)) {
        this.form.cron = this.form.cron;
        this.lastCron = this.form.cron;
      } else {
        this.form.cron = this.lastCron;
      }
    },
    handleIpAddressChange(data) {
      // 如果data包含资源信息，则查询该资源的访问凭据
      if (data && data.id) {
        this.fetchResourceCredential(data.id);
      }
    },

    // 查询资源访问凭据的方法
    fetchResourceCredential(resourceId) {
      // 引入凭据服务
      import('@/api/monitor/credentialService').then(credentialServiceModule => {
        const credentialService = credentialServiceModule.default;

        credentialService.getResourceCredential(resourceId).then(res => {
          if (res.status === 200) {
            console.log('Resource credentials:', res.data);
            // 检查返回的数据中是否有jdbc协议的凭证
            if (res.data) {
              for (let key in res.data) {
                if (res.data[key].protocol === 'jdbc') {
                  // 使用credentialService.get查询访问凭据详情
                  this.fetchJdbcCredentialDetail(credentialService, res.data[key]);
                  break;
                }
              }
            }
            // 这里可以处理凭据数据，例如保存到组件数据中或用于其他业务逻辑
            // this.resourceCredentials = res.data;
          } else {
            console.error('Failed to fetch resource credentials:', res.message);
          }
        }).catch(err => {
          console.error('Error fetching resource credentials:', err);
        });
      });
    },

    // 查询JDBC凭证详情的方法
    fetchJdbcCredentialDetail(credentialService, jdbcCredential) {
      credentialService.get(jdbcCredential.credential).then(res => {
        if (res.status === 200) {
          console.log('JDBC Credential detail:', res.data);
          // 将返回的数据res.data.parameters填充到dialogForm.param中
          if (res.data && res.data.parameters) {
            this.dialogForm.param.port = res.data.parameters.port;
            this.dialogForm.param.username = res.data.parameters.username;
            this.dialogForm.param.password = res.data.parameters.password;
            this.dialogForm.param.resource = res.data.parameters.resource;
          }
          // 这里可以处理JDBC凭证详细信息
          // this.jdbcCredentialDetail = res.data;
        } else {
          console.error('Failed to fetch JDBC credential detail:', res.message);
        }
      }).catch(err => {
        console.error('Error fetching JDBC credential detail:', err);
      });
    },
  },
};
