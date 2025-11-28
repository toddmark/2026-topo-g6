import { debounce } from "lodash";
import { mapState, mapActions } from "vuex";
import noticeMethodService from "@/api/monitor/noticeMethodService";
import accountService from "@/api/systemSetting/account/accountService";
import accountGroupService from "@/api/systemSetting/accountGroup/accountGroupService";
import { splitString, tryParse, getObject } from "@/utils/index";
import { getDefaultForm } from "./utils/index";
import {
  receiverTypeOptions,
  audioTypes,
  CHOOSING_AUDIO,
  SPEECH_AUDIO,
} from "./utils/constant";
import { validateReceiveAccounts } from "./utils/validate";
const mp3Files = require.context("/static/media/alarm", false, /\.mp3$/i);

const parseParam = (value) => {
  return value != null && value >= 0 ? parseInt(value) : null;
};

export default {
  name: "NoticeMethodInfo",
  data() {
    return {
      form: {},
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        accountIds: [
          {
            trigger: "change",
            validator: (rule, value, callback) =>
              validateReceiveAccounts({ rule, value, callback, vm: this }),
          },
        ],
        accountGroupIds: [
          {
            trigger: "change",
            validator: (rule, value, callback) =>
              validateReceiveAccounts({ rule, value, callback, vm: this }),
          },
        ],
      },
      noticeMethodOptions: [], // 通知方式选项
      noticeMethodOptMap: {},
      noticeTab: "", // 通知内容选中tab
      receiverTypeOptions, // 接收人员选项
      audioTypes, // 音频类型选项
      CHOOSING_AUDIO,
      SPEECH_AUDIO,
      accountOptions: [], // 账户下拉选项
      accountGroupOptions: [], // 账户组下拉选项
      audioOptions: [],
    };
  },
  computed: {
    ...mapState({
      detectNoticeDialogConfig: state => state.app.detectNoticeDialogConfig,
    }),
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
    this.loadAudio();
    const defaultForm = getDefaultForm();
    defaultForm.enable = this.ifAddMode || this.ifDetailMode; // 新增或详情时，默认为true
    defaultForm.id = parseParam(this.$route.params.id);

    this.form = defaultForm;

    this.initNoticeMethodOpts();

    if (this.ifEditMode || this.ifDetailMode) {
      this.queryDetail(this.form.id).then(() => {
        this.initAccountOpts();
        this.initAccountGroupOpts();
        this.$nextTick(() => {
          this.ifEditMode && this.$watchPropsChange(["form"]);
        });
      });
    } else {
      this.initAccountOpts();
      this.initAccountGroupOpts();
    }
  },
  methods: {
    ...mapActions({
      openDetectNoticeDialog: "app/openDetectNoticeDialog",
      closeDetectNoticeDialog: "app/closeDetectNoticeDialog",
    }),
    // 加载音频文件
    loadAudio() {
      this.audioOptions = [];
      for (let src of mp3Files.keys()) {
        src = src.slice(2);
        this.audioOptions.push(src);
      }
    },
    // 请求通讯方式枚举值
    initNoticeMethodOpts() {
      const enumName = "notice_method";
      const dictionaryCache = this.$store.getters.dictionaryInfo;
      const noticeMethodOptMap = {};

      if (!dictionaryCache[enumName]?.options) {
        return;
      }

      this.noticeMethodOptions = dictionaryCache[enumName].options.map(
        (opt) => {
          if (opt.value === "desk") {
            opt.disabled = true;
          }

          noticeMethodOptMap[opt.value] = opt;

          this.$set(this.form.body, opt.value, {
            alarmNotice: true,
            recoverNotice: false,
            alarmTitle: "${告警名称}",
            alarmContent: "触发了：${告警名称}告警。",
            recoverTitle: "已恢复告警：${告警名称}",
            recoverContent: "恢复了：${告警名称}告警，恢复原因：${恢复原因}",
            accountIds: null,
            accountGroupIds: null,
            voiceEnable: false,
            audioType: this.SPEECH_AUDIO,
            tipEnable: false,
            systemNotice: false,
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
          if (this.form.accountIds && this.form.accountIds.length > 0) {
            console.log("this.form.accountIds:", this.form.accountIds);
            const deletesIds = this.form.accountIds.filter(
              (id) =>
                this.accountOptions.findIndex((option) => option.value == id) <
                0
            );
            if (deletesIds && deletesIds.length > 0) {
              deletesIds.forEach((id) => {
                this.accountOptions.push({
                  label: "账户已删除",
                  value: id,
                });
              });
            }
          }
          console.log("this.accountOptions:", this.accountOptions);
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
          if (
            this.form.accountGroupIds &&
            this.form.accountGroupIds.length > 0
          ) {
            const deletesIds = this.form.accountGroupIds.filter(
              (id) =>
                this.accountGroupOptions.findIndex(
                  (option) => option.value == id
                ) < 0
            );
            if (deletesIds && deletesIds.length > 0) {
              deletesIds.forEach((id) => {
                this.accountGroupOptions.push({
                  label: "账户组已删除",
                  value: id,
                });
              });
            }
          }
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

              // 0 为桌面通知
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
    handleSystemNoticeChange(val) {
      if (!val) return;

      // 如果权限不允许，弹出开启声音提示
      if (Notification.permission !== "granted") {
        this.openDetectNoticeDialog();
      }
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
                name: "noticeMethod",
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
            name: "noticeMethod",
          },
          close: true,
        });
      }
    },
    // 跳转到编辑页
    goEdit() {
      this.$toPage(
        {
          name: "noticeMethodEdit",
          params: {
            id: this.form.id,
          },
        },
        true
      );
    },
    validateDeskParams() {
      let valid = true;

      const desk = getObject(this.form?.body?.desk);

      // 如果开启声音
      if (desk.voiceEnable) {
        // 如果选择的是“选择音频”
        if (desk.audioType === this.CHOOSING_AUDIO) {
          // 如果音频为空
          if (this.__isEmptyStrOrNull(desk.alarmAudio)) {
            valid = false;
            this.$warn("请在桌面消息中选择音频文件");
          }
        } else if (this.__isEmptyStrOrNull(desk.audioType)) {
          valid = false;
          this.$warn("请在桌面消息中选择音频类型");
        }
      }

      return valid;
    },
    async validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => {
          const deskValid = this.validateDeskParams();
          resolve(valid && deskValid);
        })
      );
    },
    // 保存
    async save() {
      const valid = await this.validate();

      if (!valid) return;

      const { ifAddMode } = this;
      // 新增、编辑使用不同方法
      const request = ifAddMode
        ? noticeMethodService.addConfig
        : noticeMethodService.editConfig;
      const form = { ...this.form, noticeType: "alarm" };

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
                name: "noticeMethodEdit",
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
    },
    // 跳转到添加页
    goAdd() {
      this.$toPage({
        name: "noticeMethodAdd",
      });
    },
    handleAuditionClick(alarmAudio, optValue) {
      if (!alarmAudio) {
        this.$message({
          message: "请先选择音频文件，再试听！",
          type: "warning",
        });
        return;
      }
      this.$refs["auditionAudio" + optValue][0].play();
    },
    handleAudioTypeChange({ optValue }) {
      this.form.body[optValue].alarmAudio = "";
    },
  },
};
