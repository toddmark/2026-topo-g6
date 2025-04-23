import { mapActions } from "vuex";
import alarmService from "@/api/monitor/alarmService.js";
import resourcePicker from "@/app/components/resource/picker/index.vue";
import { getArray } from "@/utils/index.js";
import { levelOrderTraversal } from "@/utils/tree";
import fileService from "@/api/file/fileService.js";
import kbLabelService from "@/api/kb/kbSetting/kbLabel/kbLabelService";
import kbTypeService from "@/api/kb/kbSetting/kbType/kbTypeService";
import kbKnowledgeService from "@/api/kb/kbKnowledge/kbKnowledgeService";
import trapSettingService from "@/api/monitor/trapSettingService.js";
import noticeMethodService from "@/api/monitor/noticeMethodService";

import snapShotTable from "@/app/monitor/alarm/snapShot/table.vue";
import snapShotForm from "@/app/monitor/alarm/snapShot/form.vue";

import Tinymce from "@/components/element-admin/Tinymce";

import { debounce } from "lodash";
import DetailIp from "@/app/monitor/alarm/detail/ip.vue";
import DetailPerf from "@/app/monitor/alarm/detail/perf.vue";
import DetailStorm from "@/app/monitor/alarm/detail/storm.vue";
import DetailSyslog from "@/app/monitor/alarm/detail/syslog.vue";
import DetailTrap from "@/app/monitor/alarm/detail/trap.vue";
import AlarmInput from "@/app/components/alarm/input";

import { getKeywords } from "./utils/index";
import VideoPlayDialog from "./detail/components/videoPlayDialog/index.vue";
import { getVideoDialogCfg } from "./utils/config";

export default {
  name: "AlarmDetailForm",
  components: {
    resourcePicker,
    Tinymce,
    snapShotTable,
    snapShotForm,
    DetailIp,
    DetailPerf,
    DetailStorm,
    DetailSyslog,
    DetailTrap,
    AlarmInput,
    VideoPlayDialog,
  },
  provide() {
    return {
      formData: () => this.form,
      onOpenAddKbDialog: this.openAddKbDialog,
      onOpenSearchKbDialog: this.openSearchKbDialog,
    };
  },
  props: {
    id: {
      type: [Number, String],
    },
    routePath: {
      type: String,
      default: "",
    },
    hideMap: {
      type: Object,
      default: () => {
        return {};
      },
    },
    isShowBtns: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    const validateAlarmConfig = (rule, value, callback) => {
      if (
        this.trapRuleForm.alarmConfig &&
        this.trapRuleForm.alarmConfig.filters &&
        this.trapRuleForm.alarmConfig.filters.length > 0
      ) {
        this._filterPanelValidator({
          expressions: value,
          columnName: "OID",
          comparisonName: "比较符",
          paramsName: "阈值",
        })(rule, value, callback);
      }
      callback();
    };
    const validateRestoreConfig = (rule, value, callback) => {
      if (
        this.trapRuleForm.restoreConfig &&
        this.trapRuleForm.restoreConfig.filters &&
        this.trapRuleForm.restoreConfig.filters.length > 0
      ) {
        this._filterPanelValidator({
          expressions: value,
          columnName: "OID",
          comparisonName: "比较符",
          paramsName: "阈值",
        })(rule, value, callback);
      }
      callback();
    };
    return {
      form: {
        alarmLabel: "",
        alarmLevel: null,
        alarmStatus: "",
        alarmTime: null,
        alarmType: "",
        alarmValue: "",
        confirmStatus: null,
        detectorExpression: {},
        detectorId: null,
        detectorLabel: "",
        id: null,
        indicatorName: "", //指标标识
        indicatorLabel: "", //指标名称
        recoverReason: "",
        recoverTime: null,
        resourceClass: "",
        resourceId: null,
        resourceName: "",
        updatedTime: null,
        createdTime: null,
        createdBy: "",
        updatedBy: "",
        syslogExpression: [],
      },
      columns: [],
      rules: {},
      confirmForm: {
        alarmId: null,
        confirmInfo: "",
        fileCode: "",
        fileName: "",
      },
      // 新增知识 dialog -- start
      addKbData: {
        addkbFormVisible: false,
        addKbFormLoading: true,
        btnLoading: false,
        // tinymce加载标识
        tinymceLoading: true,
        addkbForm: {
          categoryId: null,
          label: "",
          flag: "1",
          tags: [],
          description: "",
          originalContent: "",
        },
        addkbFormRules: {
          label: [{ required: true, message: "不能为空", trigger: "blur" }],
          categoryId: [
            { required: true, message: "不能为空", trigger: "change" },
          ],
        },
        // 标签选项
        tagOptions: [],
        categoryOptions: [],
        categoryProps: {
          value: "id",
          expandTrigger: "hover",
          checkStrictly: true,
          emitPath: false,
        },
      },
      confirmRules: {
        confirmInfo: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      isBeeper: false,
      fileCategory: "alarm",
      showLeaveMessageTooltip: false,
      confirmRecoverDialogVisible: false,
      handleConfirmDialogCfmLoading: false,
      snapshotDataDialogVisible: false,
      snapshotData: null,
      trapRuleDialogVisible: false,
      trapRuleForm: {
        alarmConfig: {},
        enable: true,
        ip: "",
        label: "",
        flag: "",
        level: 1,
        oid: "",
        alarmSpecific: "",
        restoreConfig: {},
        trapType: "",
        restoreTrapType: "",
        restoreOid: "",
        restoreCustom: false,
        restoreSpecific: "",
        version: "",
        noticeMethodId: null,
      },
      trapRuleRules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        version: [{ required: true, message: "不能为空", trigger: "change" }],
        alarmConfig: [
          {
            required: false,
            validator: validateAlarmConfig,
            trigger: "change",
          },
        ],
        restoreConfig: [
          {
            required: false,
            validator: validateRestoreConfig,
            trigger: "change",
          },
        ],
      },
      oids: [],
      restoreOids: [],
      ips: [],
      snmpOptions: [
        {
          label: "V1",
          value: "V1",
        },
        {
          label: "V2C/V3",
          value: "V2C",
        },
      ],
      oidOptions: [],
      restoreOidOptions: [],
      showfilterPanel: true,
      noticeMethodOptions: [],
      trapRuleDialogLoading: false,
      noTrapRule: false,
      ensureRules: {
        "confirmData.confirmInfo": [
          { required: true, message: "不能为空", trigger: "blur" },
        ],
      },
      dialogEnsureVisible: false,
      ensureForm: {
        alarmIds: [this.id],
        delayTime: 0,
        confirmData: {
          confirmInfo: "",
        },
      },
      delayTimeOptions: [
        {
          label: "不延迟",
          value: 0,
        },
        {
          label: "10分钟",
          value: 600,
        },
        {
          label: "30分钟",
          value: 1800,
        },
        {
          label: "1小时",
          value: 3600,
        },
        {
          label: "6小时",
          value: 21600,
        },
        {
          label: "12小时",
          value: 43200,
        },
      ],
      timer: null,
      videoDialogCfg: getVideoDialogCfg(),
    };
  },
  computed: {
    perfIndicatorTags() {
      const tags = [];
      // 如果是性能告警（性能告警中包含离线告警），那么将指标和指标项加到tags里面
      if (this.form.alarmType === "perf") {
        const indicatorItemPage = getArray(this.$refs.detail.indicatorItemPage);
        indicatorItemPage.forEach((item) => {
          const { indicatorLabel, itemLabel } = item;

          [indicatorLabel, itemLabel].forEach((label) => {
            if (this.__isNotEmpty(label)) {
              tags.push({
                label,
                value: label,
              });
            }
          });
        });
      }

      return tags;
    },
    alarmTags() {
      const alarmTags = [];
      const form = this.$refs.detail.form;
      const notTranslateKeys = [
        "resourceIp",
        "indicatorLabel",
        "detectorLabel",
      ];
      const metaClass = form.resourceClass;
      const alarmType = form.alarmType;

      notTranslateKeys.forEach((key) => {
        if (this.__isNotEmpty(form[key])) {
          alarmTags.push({
            label: form[key],
            value: form[key],
          });
        }
      });

      const resourceLabel = this.__getMetaLabel(metaClass);
      const alarmTypeLabel = this.__translateByEnum(
        "monitor_detector_type",
        alarmType
      );

      [resourceLabel, alarmTypeLabel].forEach((label) => {
        if (this.__isNotEmpty(label)) {
          alarmTags.push({
            label,
            value: label,
          });
        }
      });

      // 如果是性能告警（性能告警中包含离线告警），那么将指标和指标项加到tags里面
      this.perfIndicatorTags.forEach((perfTag) => {
        const ifExist = alarmTags.find(
          (alarmTag) => alarmTag.label === perfTag.label
        );

        if (!ifExist) {
          alarmTags.push(perfTag);
        }
      });

      return alarmTags;
    },
  },
  watch: {
    "form.alarmLabel": {
      handler: debounce(function (val) {
        console.log("🚀 ~ val:", val);
        const path = this.routePath;

        if (path) {
          this.$updateVisitedView({
            path,
            subTitle: val,
          });
        }
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.form.id = this.id;
    this.queryNoticeMethodOptions().then(() => {
      this.$emit("start-loading");
      this.getAlarm().finally(() => {
        this.$emit("stop-loading");
      });
    });
  },
  deactivated() {
    // 页面失活，隐藏message弹窗
    this.closeLeaveMessageTooltip();
  },
  methods: {
    ...mapActions({
      openHelpCenterDialog: "app/openHelpCenterDialog",
      setKeywordInUserbar: "app/setKeywordInUserbar",
      setSearchOnFirstTime: "app/setSearchOnFirstTime",
    }),
    refreshAlarmStatus() {
      this.getAlarm()
        .then(() => {
          if (this.form.alarmStatus === "ALARM") {
            if (!this.timer) {
              this.timer = setInterval(() => {
                this.refreshAlarmStatus();
              }, 500);
            }
          } else {
            clearInterval(this.timer);
            this.timer = null;
          }
        })
        .catch(() => {
          clearInterval(this.timer);
          this.timer = null;
        });
    },
    getAlarm() {
      return alarmService.getAlarm(this.form.id).then((res) => {
        if (res.status == 200) {
          this.form = res.data ? res.data : {};
          if (!this.form.detectorExpression) {
            this.form.detectorExpression = {};
          }
          if (this.form.alarmType === "syslog") {
            this.form.syslogExpression = JSON.parse(res.data.syslogExpression);
          }
          if (
            this.form.alarmType == "perf" &&
            this.form.snapshotIndicatorValue
          ) {
            this.snapshotData = JSON.parse(this.form.snapshotIndicatorValue);
          } else {
            this.snapshotData = null;
          }
          if (this.form.alarmType === "trap") {
            this.getTrapSetting();
          } else {
            this.closeTrapRuleDialog();
          }
          this.$set(
            this.form,
            "duration",
            this.__formatDuration(this.form.alarmTime, this.form.recoverTime)
          );
          try {
            if (res.data.alarmType === "ip") {
              this.form.alarmValue =
                res.data.alarmValue != null && res.data.alarmValue != ""
                  ? res.data.alarmValue
                  : {};
              this.form.alarmValue.variable =
                this.form.alarmValue.variable != null &&
                this.form.alarmValue.variable != ""
                  ? this.form.alarmValue.variable
                  : {};
            } else {
              this.form.alarmValue =
                res.data.alarmValue != null && res.data.alarmValue != ""
                  ? JSON.parse(res.data.alarmValue)
                  : {};
              this.form.alarmValue.variable =
                this.form.alarmValue.variable != null &&
                this.form.alarmValue.variable != ""
                  ? JSON.parse(this.form.alarmValue.variable)
                  : {};
            }
          } catch (error) {
            console.log(error);
          }
          if (this.form.alarmStatus == "ALARM") {
            this.isBeeper = true;
          } else {
            this.isBeeper = false;
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },
    goback() {
      this.$backPage({ to: { name: "alarm" }, close: true });
    },
    goFaReport(reportId) {
      this.$toPage({ name: "analysisResultDetail", params: { id: reportId } });
    },
    alarmClick(item) {
      if (item.id === this.form.id) {
        // 该条历史数据就是本详情页的数据，就不用跳转了
        return;
      }
      this.$toPage({ name: "alarmDetail", params: { id: item.id } });
    },
    confirmAlarm() {
      this.$refs.confirmForm.validate(async (valid) => {
        if (valid) {
          if (this.confirmForm.fileCode) {
            await fileService.confirmUpload(this.confirmForm.fileCode);
          }
          alarmService.confirmAlarm(this.confirmForm).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "确认成功",
                type: "success",
              });
              this.getAlarm();
              this.closeLeaveMessageTooltip();
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message);
            }
          });
        } else {
          return false;
        }
      });
    },
    openConfirmRecoverDialog() {
      this.confirmRecoverDialogVisible = true;
    },
    closeConfirmRecoverDialog() {
      this.confirmRecoverDialogVisible = false;
    },
    handleConfirmDialogCfm() {
      this.handleConfirmDialogCfmLoading = true;

      alarmService
        .recoverAlarm(this.form.id)
        .then((res) => {
          if (res.status === 200) {
            this.$message({
              message: "恢复成功",
              type: "success",
            });
            this.closeConfirmRecoverDialog();
            this.getAlarm();
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message);
          }
        })
        .finally(() => {
          this.handleConfirmDialogCfmLoading = false;
        });
    },
    refreshDuration() {
      if (this.form) {
        this.form.duration = this.__formatDuration(
          this.form.alarmTime,
          this.form.recoverTime
        );
        if (this.form.alarmStatus == "ALARM") {
          this.isBeeper = true;
        } else {
          this.isBeeper = false;
        }
      }
    },
    uploadFile() {
      this.$refs.fileInput.click();
    },
    fileChange(e) {
      const file = e.target.files[0];
      if (file) {
        const mb = file.size / (1024 * 1024);
        if (mb > 5) {
          this.$message({
            message: "文件不能超过5M，请重新上传！",
            type: "warning",
          });
          return;
        }
        const formData = new FormData();
        formData.append("file", file);
        fileService.upload(formData, this.fileCategory).then((res) => {
          if (res.status == 200) {
            this.confirmForm.fileCode = res.data;
            const pos = this.$refs.fileInput.value.lastIndexOf("\\");
            this.confirmForm.fileName = this.$refs.fileInput.value.substring(
              pos + 1
            );
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message);
          }
        });
      }
    },
    removeFile() {
      this.confirmForm.fileCode = "";
      this.confirmForm.fileName = "";
      this.$refs.fileInput.value = null;
    },
    // 查询标签选项
    queryTags(params = {}) {
      const alarmTags = getArray(params.alarmTags);
      let tagOptions = [...alarmTags];

      return kbLabelService
        .getTree()
        .then((res) => {
          if (res.status === 200) {
            let alarmsOptionsMap = tagOptions.reduce((map, opt) => {
              map.set(opt.value, true);
              return map;
            }, new Map());

            res.data.forEach((tag) => {
              if (!alarmsOptionsMap.has(tag.label)) {
                tagOptions.push({
                  ...tag,
                  value: tag.label,
                });
              }
            });

            alarmsOptionsMap = null;
          } else {
            this.$errorTip(res.message);
          }

          this.addKbData.tagOptions = tagOptions;
        })
        .catch(() => {
          this.addKbData.tagOptions = tagOptions;
        });
    },
    // 查询知识分类
    queryCategories() {
      return kbTypeService.getTree().then((res) => {
        if (res.status === 200) {
          const categoryOptions = getArray(res.data);

          levelOrderTraversal({
            root: categoryOptions,
            cb: ({ node }) => {
              if (Array.isArray(node.children) && node.children.length === 0) {
                delete node.children;
              }
            },
          });

          this.addKbData.categoryOptions = categoryOptions;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    async openAddKbDialog() {
      this.addKbData.addkbFormVisible = true;
      this.addKbData.addKbFormLoading = true;

      const alarmTags = this.alarmTags;
      const queryTagProm = this.queryTags({ alarmTags });
      const queryCategoryProm = this.queryCategories();
      const PromiseList = [queryTagProm, queryCategoryProm];

      await Promise.allSettled(PromiseList);

      this.addKbData.addkbForm.tags = alarmTags.map((item) => item.value);
      this.addKbData.addKbFormLoading = false;
    },
    confirmAddKbDialog() {
      this.$refs.addkbForm.validate((valid, params) => {
        if (valid) {
          const data = { ...this.addKbData.addkbForm };
          data.tags = data.tags.join(",");

          let content = "";

          if (
            typeof data.originalContent === "string" &&
            data.originalContent.length
          ) {
            let divDom = document.createElement("div");
            divDom.innerHTML = data.originalContent;
            content = divDom.innerText.trim().replaceAll("\n", "");
            divDom = null;
          }

          data.content = content;

          this.addKbData.btnLoading = true;

          kbKnowledgeService
            .add(data)
            .then((res) => {
              if (res.status == 200) {
                this.$success("保存成功");
                this.closeAddKbDialog();
              } else {
                this.$errorTip(res.message);
              }
            })
            .catch((err) => {
              this.$errorTip("保存失败", err);
            })
            .finally(() => {
              this.addKbData.btnLoading = false;
            });
        }
      });
    },
    closeAddKbDialog() {
      this.addKbData.addkbFormVisible = false;
      this.addKbData.addKbFormLoading = false;
      this.addKbData.tinymceLoading = true;
      this.addKbData.btnLoading = false;
      this.$refs.addkbForm.resetFields();
    },
    openVideoPlayDialog() {
      this.videoDialogCfg.visible = true;
    },
    closeVideoPlayDialog() {
      this.videoDialogCfg = getVideoDialogCfg();
    },
    openSearchKbDialog() {
      if (this.form.alarmType === "perf") {
        this.setPerfKeywords();
      } else if (this.form.alarmType === "storm") {
        this.setStormKeyswords();
      } else if (this.form.alarmType === "trap") {
        this.setTrapKeywords();
      } else if (this.form.alarmType === "syslog") {
        this.setSyslogKeywords();
      } else if (this.form.alarmType === "ip") {
        this.setIpKeywords();
      }

      this.openHelpCenterDialog();
    },
    setPerfKeywords() {
      const form = this.$refs.detail.form;
      const detectorLabel = form.detectorLabel;
      const perfIndicatorLabels = this.perfIndicatorTags.map(
        (tag) => tag.label
      );
      const keywords = getKeywords({
        labels: [detectorLabel, ...perfIndicatorLabels],
      });

      this.setKeywordInUserbar(keywords);
      this.setSearchOnFirstTime(true);
    },
    setStormKeyswords() {
      this.setKeywordInUserbar("广播风暴");
      this.setSearchOnFirstTime(true);
    },
    setTrapKeywords() {
      const form = this.$refs.detail.form;
      const { alarmValue } = form;
      let alarmLabel = "";

      if (alarmValue) {
        alarmLabel = this.__translateByEnum("generic_trap", alarmValue.type);
      }

      const keywords = getKeywords({ labels: ["trap", alarmLabel] });
      this.setKeywordInUserbar(keywords);
      this.setSearchOnFirstTime(true);
    },
    setSyslogKeywords() {
      const form = this.$refs.detail.form;
      const { alarmLabel } = form;
      const keywords = getKeywords({ labels: ["syslog", alarmLabel] });
      this.setKeywordInUserbar(keywords);
      this.setSearchOnFirstTime(true);
    },
    setIpKeywords() {
      const form = this.$refs.detail.form;
      const { resourceIp, detectorLabel } = form;
      const keywords = getKeywords({
        labels: [resourceIp, detectorLabel],
      });
      this.setKeywordInUserbar(keywords);
      this.setSearchOnFirstTime(true);
    },
    tinymceLoadFinish() {
      this.addKbData.tinymceLoading = false;
    },
    showStormAlarmPlay() {
      // this.$refs.stormAlarmPlay.showDialog();

      this.$toPage({
        name: "netStormPlay",
        params: { label: this.form.alarmLabel },
      });
    },
    openLeaveMessageTooltip() {
      if (this.showLeaveMessageTooltip) {
        this.closeLeaveMessageTooltip();
      } else {
        this.confirmForm.alarmId = this.form.id;
        this.confirmForm.confirmInfo = "";
        this.confirmForm.fileCode = "";
        this.confirmForm.fileName = "";
        this.showLeaveMessageTooltip = true;
        this.$refs.confirmForm.resetFields();
      }
    },
    closeLeaveMessageTooltip() {
      this.showLeaveMessageTooltip = false;
    },
    closeSnapshotDataDialog() {
      this.snapshotDataDialogVisible = false;
    },
    showSnapshotData() {
      this.snapshotDataDialogVisible = true;
    },
    openTrapRuleDialog() {
      this.trapRuleDialogVisible = true;
      this.getTrapSetting();
    },
    closeTrapRuleDialog() {
      const flag = this.trapRuleForm.flag;
      this.trapRuleForm = {
        alarmConfig: {},
        enable: true,
        ip: "",
        label: "",
        flag: flag,
        level: 1,
        oid: "",
        restoreConfig: {},
        trapType: "",
        restoreTrapType: "",
        restoreOid: "",
        restoreCustom: false,
        version: "",
        noticeMethodId: null,
      };
      this.oids = [];
      this.restoreOids = [];
      this.ips = [];
      (this.oidOptions = []),
        (this.restoreOidOptions = []),
        (this.trapRuleDialogVisible = false);
    },
    getTrapSetting() {
      this.showfilterPanel = false;
      this.trapRuleDialogLoading = true;
      trapSettingService
        .getTrapAlarm(this.form.detectorId)
        .then((res2) => {
          if (res2.status == 200) {
            this.trapRuleForm = res2.data;
            this.oids =
              this.trapRuleForm.oid != null && this.trapRuleForm.oid != ""
                ? this.trapRuleForm.oid.split(",")
                : [];
            this.restoreOids =
              this.trapRuleForm.restoreOid != null &&
              this.trapRuleForm.restoreOid != ""
                ? this.trapRuleForm.restoreOid.split(",")
                : [];
            this.oidOptions = [];
            this.oids.forEach((p) => {
              this.oidOptions.push({
                label: p,
                value: p,
              });
            });
            this.restoreOidOptions = [];
            this.restoreOids.forEach((p) => {
              this.restoreOidOptions.push({
                label: p,
                value: p,
              });
            });
            this.ips =
              this.trapRuleForm.ip != null && this.trapRuleForm.ip != ""
                ? this.trapRuleForm.ip.split(",")
                : [];
            this.$nextTick(() => {
              this.showfilterPanel = true;
            });
            this.noTrapRule = false;
          } else if (res2.status != 404) {
            this.noTrapRule = false;
            this.$errorTip(res2.message);
          } else {
            const noticeMethod = this.noticeMethodOptions.find(
              (item) => item.flag == "0"
            );
            let noticeMethodId = null;
            if (noticeMethod) {
              noticeMethodId = noticeMethod.value;
            }
            this.trapRuleForm = {
              alarmConfig: {
                filters: [],
              },
              enable: true,
              ip: "",
              label: "",
              flag: "1",
              level: 1,
              oid: "",
              alarmSpecific: "",
              restoreConfig: {
                filters: [],
              },
              trapType: "",
              restoreTrapType: "",
              restoreOid: "",
              restoreCustom: false,
              restoreSpecific: "",
              version: "V1",
              noticeMethodId: noticeMethodId,
            };
            this.noTrapRule = true;
            this.$nextTick(() => {
              this.showfilterPanel = true;
            });
          }
        })
        .finally(() => {
          this.trapRuleDialogLoading = false;
        });
    },
    saveTrapRule() {
      this.trapRuleForm.oid = this.oids?.join(",");
      this.trapRuleForm.restoreOid = this.restoreOids?.join(",");
      this.trapRuleForm.ip = this.ips?.join(",");
      this.$refs.trapRuleForm.validate((valid) => {
        if (valid) {
          if (
            !this.trapRuleForm.restoreCustom &&
            this.trapRuleForm.restoreConfig
          ) {
            this.trapRuleForm.restoreConfig.filters = [];
          }
          if (this.trapRuleForm.noticeMethodId === "") {
            this.trapRuleForm.noticeMethodId = null;
          }
          if (this.trapRuleForm.flag == "1" && !this.noTrapRule) {
            // 自定义类型的告警规则，对应编辑
            trapSettingService.editTrapAlarm(this.trapRuleForm).then((res) => {
              if (res.status === 200) {
                this.closeTrapRuleDialog();
                this.$message({
                  message: "保存成功",
                  type: "success",
                });

                setTimeout(() => {
                  this.getAlarm();
                }, 2000);
              } else {
                this.$errorTip(res.message);
              }
            });
          } else {
            //系统类型的告警规则，对应新增
            const params = { ...this.trapRuleForm, flag: "1" };
            trapSettingService.saveTrapAlarm(params).then((res) => {
              if (res.status === 200) {
                this.closeTrapRuleDialog();
                this.$message({
                  message: "保存成功",
                  type: "success",
                });
              } else {
                this.$errorTip(res.message);
              }
            });
          }
        } else {
          return false;
        }
      });
    },
    queryNoticeMethodOptions() {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
        noticeType: "alarm",
      };

      return noticeMethodService.queryConfigList(config).then((res) => {
        if (res.status == 200) {
          this.noticeMethodOptions = res.data.rows.map((item) => {
            return {
              label: item.label,
              value: item.id,
              flag: item.flag,
            };
          });
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    changeOidOptions(param) {
      if (param != null && param.length > 0) {
        param.forEach((p) => {
          const index = this.oidOptions.findIndex((po) => po.value == p);
          if (index < 0) {
            this.oidOptions.push({
              label: p,
              value: p,
            });
          }
        });
      }
    },
    changeRestoreOidOptions(param) {
      if (param != null && param.length > 0) {
        param.forEach((p) => {
          const index = this.restoreOidOptions.findIndex((po) => po.value == p);
          if (index < 0) {
            this.restoreOidOptions.push({
              label: p,
              value: p,
            });
          }
        });
      }
    },
    closeEnsure() {
      this.dialogEnsureVisible = false;
      this.ensureForm.delayTime = 0;
      this.ensureForm.confirmData.confirmInfo = "";
    },
    ensureAlarm() {
      this.dialogEnsureVisible = true;
    },
    confirmEnsureAlarm() {
      this.$refs.ensureForm.validate((valid) => {
        if (valid) {
          const params = JSON.parse(JSON.stringify(this.ensureForm));
          if (this.currTreeType === "storm") {
            Reflect.deleteProperty(params, "delayTime");
          } else {
            params.delayTime = params.delayTime <= 0 ? null : params.delayTime;
          }
          const delayLabel = this.delayTimeOptions.find(
            (item) => item.value === this.ensureForm.delayTime
          ).label;
          params.confirmData.confirmInfo += "[告警延迟" + delayLabel + "]";
          alarmService.ensureDelayAlarm(params).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "确认成功",
                type: "success",
              });
              this.$store.dispatch("app/setAlarmConfirmed", true);
              this.closeEnsure();
              this.getAlarm();
            } else {
              this.$errorTip(res.message);
            }
          });
        } else {
          return false;
        }
      });
    },
  },
};
