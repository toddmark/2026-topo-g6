import { debounce } from "lodash";
import noticeMethodService from "@/api/monitor/noticeMethodService";
import accountService from "@/api/systemSetting/account/accountService";
import accountGroupService from "@/api/systemSetting/accountGroup/accountGroupService";
import { splitString, tryParse } from "@/utils/index";
import { receiverTypeOptions, getChangingNoticeForm } from "./utils/config";

const parseParam = (value) => {
  return value != null && value >= 0 ? parseInt(value) : null;
};

export default {
  name: "ChangingNoticeDetail",
  data() {
    return {
      form: {},
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      noticeMethodOptions: [], // 通知方式选项
      noticeMethodOptMap: {},
      noticeTab: "", // 通知内容选中tab
      receiverTypeOptions, // 接收人员选项
      accountOptions: [], // 账户下拉选项
      accountGroupOptions: [], // 账户组下拉选项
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
    ifSystemFlag() {
      return this.form.flag === "0";
    },
    ifShowEditBtn() {
      return (
        this.ifDetailMode && (this.ifSystemFlag || this.form.enable == false)
      );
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
  },
  created() {
    const defaultForm = getChangingNoticeForm();
    defaultForm.enable = this.ifAddMode || this.ifDetailMode; // 新增或详情时，默认为true
    defaultForm.id = parseParam(this.$route.params.id);

    this.form = defaultForm;

    this.initNoticeMethodOpts();
    this.initAccountOpts();
    this.initAccountGroupOpts();

    if (this.ifEditMode || this.ifDetailMode) {
      this.queryDetail(this.form.id).then(() => {
        this.$nextTick(() => {
          this.ifEditMode && this.$watchPropsChange(["form"]);
        });
      });
    }
  },
  methods: {
    // 请求通讯方式枚举值
    initNoticeMethodOpts() {
      const enumName = "notice_method";
      const dictionaryCache = this.$store.getters.dictionaryInfo;
      const noticeMethodOptMap = {};
      this.noticeMethodOptions = dictionaryCache[enumName].options.map(
        (opt) => {
          if (opt.value === "desk") {
            opt.disabled = true;
          }

          noticeMethodOptMap[opt.value] = opt;

          this.$set(this.form.body, opt.value, {
            alarmNotice: true,
            title: "",
            content: "",
            accountIds: null,
            accountGroupIds: null,
            voiceEnable: false,
            receiverType: 0, //(0：全部，1：自定义)
            noticeMethod: opt.value,
          });

          return opt;
        }
      );
      this.noticeMethodOptMap = noticeMethodOptMap;
      this.noticeTab = this.noticeMethodOptions[0].value;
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
    // 请求账户组下拉选项
    initAccountGroupOpts() {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
      };

      accountGroupService.queryAccountGroup(config).then((res) => {
        if (res.status == 200) {
          this.accountGroupOptions = res.data.rows.map((item) => {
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
    queryDetail(id) {
      if (id === null) return Promise.reject("id is not allow null");

      return noticeMethodService.getConfigInfo(id).then((res) => {
        if (res.status === 200) {
          const { label, flag, enable } = res.data;
          const noticeMethod = splitString({ data: res.data.noticeMethod });
          let accountIds = [];
          let accountGroupIds = [];
          let receiverType = 0;
          const body = tryParse(res.data.body, []).reduce(
            (body, item, index) => {
              body[item.noticeMethod] = item;

              if (index === 0) {
                accountIds = splitString({ data: item.accountIds }).map((id) =>
                  Number(id)
                );
                accountGroupIds = splitString({
                  data: item.accountGroupIds,
                }).map((id) => Number(id));
                receiverType = item.receiverType;
              }
              return body;
            },
            {}
          );

          this.form = {
            ...this.form,
            label,
            flag,
            noticeMethod,
            enable,
            body: { ...this.form.body, ...body },
            accountIds,
            accountGroupIds,
            receiverType, //(0：全部，1：自定义)
          };
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    handleNoticeMethodChange(value, checked) {
      if (checked) {
        this.noticeTab = value;
      } else {
        if (this.noticeTab === value) {
          this.noticeTab = this.noticeMethodOptions[0].value;
        }
      }

      this.unsave = true;
    },
    handleReceiverTypeChange(value) {
      if (value === 0) {
        this.form.accountGroupIds = [];
        this.form.accountIds = [];
      }
    },
    goback() {
      if (this.unsave) {
        this.$hiteConfirm("有数据未保存，要返回吗?", "提示", {
          confirmButtonText: "继续",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            this.$backPage({
              to: {
                name: "configChangingNotice",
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
            name: "configChangingNotice",
          },
          close: true,
        });
      }
    },
    // 跳转到编辑页
    goEdit() {
      this.$toPage(
        {
          name: "configChangingNoticeEdit",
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
            ? noticeMethodService.addConfig
            : noticeMethodService.editConfig;
          const form = { ...this.form, noticeType: "configUpdate" };

          form.noticeMethod = form.noticeMethod.join(",");

          form.body = Object.keys(form.body)
            .filter((key) => this.form.noticeMethod.includes(key))
            .reduce((body, key) => {
              const item = form.body[key];

              item.accountIds = form.accountIds.join(",");
              item.accountGroupIds = form.accountGroupIds.join(",");
              item.receiverType = form.receiverType;

              body.push(item);
              return body;
            }, []);

          request(form).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: "success",
              });

              // 新增成功后，跳转至编辑页
              if (ifAddMode) {
                this.$toPage(
                  {
                    name: "configChangingNoticeEdit",
                    params: {
                      id: res.data.id,
                    },
                  },
                  true
                );
              } else {
                // 编辑成功后重新请求当前页数据
                this.queryDetail(this.form.id).then(() => {
                  this.$nextTick(() => {
                    this.unsave = false;
                  });
                });
              }
            } else {
              this.$errorTip(res.message);
            }
          });
        } else {
          return false;
        }
      });
    },
    // 跳转到添加页
    goAdd() {
      this.$toPage({
        name: "configChangingNoticeAdd",
      });
    },
    handleAuditionClick() {
      this.$refs.auditionAudio[0].play();
    },
  },
};
