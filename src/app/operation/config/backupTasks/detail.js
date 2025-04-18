import { debounce } from "lodash";
import configBackupRuleService from "@/api/operation/configBackupRuleService";
import accountService from "@/api/systemSetting/account/accountService";
import NoticeMethodSelect from "@/app/components/noticeMethod/select/index.vue";
import { getObject, splitString } from "@/utils/index";
import TaskResourceTable from "./components/taskResourceTable/index.vue";
import {
  getTaskDetailDefaultForm,
  cycleOptions,
  backupNumberOptions,
  getTimePickerOptions,
  daysOfWeekOptions,
  daysOfMonthOptions,
} from "./utils/config";

export default {
  name: "BackupTaskDetail",
  components: {
    NoticeMethodSelect,
    TaskResourceTable,
  },
  data() {
    const timePickerOptions = getTimePickerOptions();

    return {
      form: getTaskDetailDefaultForm(),
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "change" }],
        cycle: [{ required: true, message: "不能为空", trigger: "change" }],
        time: [{ required: true, message: "不能为空", trigger: "change" }],
        validity: [{ required: true, message: "不能为空", trigger: "change" }],
        params: [
          {
            required: true,
            type: "array",
            message: "不能为空",
            trigger: "change",
          },
        ],
        // receiver: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      originResourceIds: [],
      cycleOptions,
      backupNumberOptions,
      timePickerOptions,
      daysOfWeekOptions,
      daysOfMonthOptions,
      accountOptions: [], // 邮件推送下拉选项
      saving: false, // 保存按钮 loading
    };
  },
  computed: {
    routeName() {
      return this.$route.name || "";
    },
    // 是否是新增模式
    ifAddMode() {
      return this.routeName.includes("Add");
    },
    // 是否是编辑模式
    ifEditMode() {
      return this.routeName.includes("Edit");
    },
    // 是否是详情只读模式
    ifDetailMode() {
      return this.routeName.includes("Detail");
    },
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
    unsave: {
      handler(val) {
        console.log(val);
      },
      immediate: true,
    }
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      if (this.$route.params.id) {
        this.queryDetail().then(() => {
          setTimeout(() => {
            this.$watchPropsChange(["form"]);
          }, 1000);
        });
      } else {
        if (this.ifAddMode) {
          this.$watchPropsChange(["form"]);
        }
      }

      this.initAccountOpts();
    },
    queryDetail() {
      return configBackupRuleService
        .queryRule({ id: this.$route.params.id })
        .then((res) => {
          if (res.status === 200) {
            this.form = getObject(res.data);
            const params = this.form.params;
            this.form.params = params;
            this.form.receiver = splitString({ data: this.form.receiver }).map(
              (id) => Number(id)
            );
            this.originResourceIds = params.map((item) => item.resourceId);
          } else {
            this.$errorTip(res.message);
          }
        });
    },
    // 请求账户下拉选项
    initAccountOpts() {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
      };

      accountService.queryAccount(config).then((res) => {
        if (res.status == 200) {
          this.accountOptions = res.data.rows.map((item) => {
            return {
              label: item.name,
              value: item.id,
            };
          });
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    async goback() {
      if (this.unsave) {
        const { action } = await this.$commonHiteConfirm({
          text: "有数据未保存，要返回吗?",
        });

        if (action !== "confirm") return;
      }

      this.$backPage({
        to: {
          name: "configBackupTasks",
        },
        close: true,
      });
    },
    // 跳转到编辑页
    goEdit() {
      this.$toPage(
        {
          name: "configBackupTasksEdit",
          params: {
            id: this.form.id,
          },
        },
        true
      );
    },
    // 保存
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          const { ifAddMode } = this;
          // 新增、编辑使用不同方法
          const request = ifAddMode
            ? configBackupRuleService.addRule
            : configBackupRuleService.editRule;
          const form = { ...this.form };

          form.params = form.params.map((param) => {
            const { ip, resourceId, snmp, ssh, telnet, tftp } = param;
            return { ip, resourceId, snmp, ssh, telnet, tftp };
          });

          form.receiver = form.receiver.join(",");

          this.saving = true;

          request(form)
            .then((res) => {
              if (res.status === 200) {
                this.$message({
                  message: "保存成功",
                  type: "success",
                });

                // 新增成功后，跳转至编辑页
                if (ifAddMode) {
                  this.$toPage(
                    {
                      name: "configBackupTasksEdit",
                      params: {
                        id: res.data,
                      },
                    },
                    true
                  );
                } else {
                  // 编辑成功后重新请求当前页数据
                  this.queryDetail().then(() => {
                    this.$nextTick(() => {
                      this.unsave = false;
                    });
                  });
                }
              } else {
                this.$errorTip(res.message);
              }
            })
            .finally(() => {
              this.saving = false;
            });
        } else {
          return false;
        }
      });
    },
    // 跳转到添加页
    goAdd() {
      this.$toPage({
        name: "configBackupTasksAdd",
      });
    },
    cycleChange(val) {
      this.form.time = "";
    },
  },
};
