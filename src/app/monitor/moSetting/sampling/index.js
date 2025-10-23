import appAccoutService from "@/api/systemSetting/account/appAccount.js";
import { validateIp } from "@/components/hite/ip/rule";
import { splitString, getArray } from "@/utils/index";
import conditionTableVue from "@/app/monitor/moSetting/syslogSetting/conditionTable";
import metaResource from "@/app/components/meta/resource/index.vue";
import DebounceUtil from "@/utils/lodash/debounceUtil";
import { syslogLevel, syslogType } from "./constant";
import {
  getDefaultSamplingForm,
  getDefaultTrapReceiveForm,
  getDefaultSyslogReceiveForm,
  addToChangingMap,
  removeFromChangingMap,
  isSomeChanging,
  isShowStartServiceBtn,
  isShowStopServiceBtn,
  getManageRange,
} from "./utils";
import {
  querySamplingPage,
  updateSampling,
  updateMember,
  restartMember,
} from "./utils/request";

export default {
  name: "sampling",
  components: {
    metaResource,
    conditionTableVue,
  },
  created() {
    this.loadPage();
    this.initDebounce();
  },
  mounted() {
    const resourceRoot = this.__getMetaClass("Resource");
    if (resourceRoot) {
      this.resourceInfo([resourceRoot]);
    }
  },
  beforeDestroy() {
    this.destroyDebounce();
  },
  data() {
    return {
      tableConfig: {
        refresh: {
          topics: "app_account_change"
        },
        selectMode: "",
        columns: [
          {
            name: "arrow",
            label: "",
            type: "expand",
            sortable: false,
            width: 50,
          },
          { name: "appId", label: "采集器标识", width: 350, widthFixed: true },
          { name: "label", label: "采集器名称", width: 200, widthFixed: true },
          {
            name: "ip",
            label: "IP地址",
            width: 150,
            type: "template",
            widthFixed: true,
          },
          {
            name: "installMode",
            label: "分布式部署",
            type: "enum",
            options: [
              { label: "否", value: 0 },
              { label: "是", value: 1 },
            ],
            width: 110,
            widthFixed: true,
          },
          {
            name: "status",
            label: "管理状态",
            type: "template",
            width: 100,
            widthFixed: true,
          },
          { name: "description", label: "描述", width: 330 },
          {
            name: "flag",
            label: "标记",
            type: "enum",
            enum: "system_flag",
            width: 70,
            widthFixed: true,
          },
        ],
        operation: {
          actions: [
            {
              label: "启用",
              icon: "start",
              permission: "monitor:sampling:add",
              act: this.changeStatus,
              hide: true,
              validate: (row, index) => {
                return row.status === "0";
              },
            },
            {
              label: "停用",
              icon: "stop",
              permission: "monitor:sampling:add",
              act: this.changeStatus,
              hide: true,
              validate: (row, index) => {
                return row.status === "1";
              },
            },
            {
              label: "修改",
              icon: "edit",
              permission: "monitor:sampling:add",
              act: this.openEdit,
            },
            {
              label: "删除",
              icon: "delete",
              permission: "monitor:sampling:add",
              hide: true,
              act: this.deleteOne,
              validate: (row, index) => {
                return row.flag == "1";
              },
            },
          ],
        },
        defaultExpandAll: true,
        cacheExpandedRows: true,
        cacheExpandedRowsKey: "id",
      },
      childTableConfig: {
        selectMode: "",
        columns: [
          { name: "name", label: "服务名称", width: 250, widthFixed: true },
          {
            name: "status",
            label: "管理状态",
            type: "template",
            width: 100,
            widthFixed: true,
          },
          {
            name: "runningStatus",
            label: "运行状态",
            type: "template",
            width: 100,
            widthFixed: true,
          },
          {
            name: "_manageRange",
            label: "管理范围",
            width: 250,
          },
          { name: "description", label: "描述", width: 350, widthFixed: true },
          {
            name: "lastTime",
            label: "上次连接时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
        ],
        operation: {
          width: 100,
          actions: [
            {
              name: "setting",
              label: "高级设置",
              icon: "setting",
              permission: "monitor:sampling:add",
              act: this.advancedSettings,
              hide: true,
              //   , validate: (row, index) => {
              //   if (row.appId === "default-sampling") {
              //     return row.type !== "sampling"
              //   }

              //   return true;
              // }
            },
            {
              label: "启用",
              icon: "start",
              permission: "monitor:sampling:add",
              act: this.startServiceStatus,
              hide: true,
              validate: (row, index) => {
                return isShowStartServiceBtn({ row });
              },
            },
            {
              label: "停用",
              icon: "stop",
              permission: "monitor:sampling:add",
              act: this.stopServiceStatus,
              hide: true,
              validate: (row, index) => {
                return isShowStopServiceBtn({ row });
              },
            },
            {
              label: "重启",
              icon: "&#xe697;",
              permission: "monitor:sampling:add",
              act: this.restart,
              hide: true,
              validate: (row, index) => {
                return isShowStopServiceBtn({ row });
              },
            },
          ],
        },
      },
      page: [],
      add: {
        visible: false,
        data: {
          label: "",
          status: "1",
          ip: "",
          installMode: 0,
          description: "负责管理范围的指标采集和日志采集",
        },
        rules: {
          ip: [
            {
              required: true,
              message: "不能为空",
              trigger: ["blur", "change"],
              validator: validateIp,
            },
          ],
          label: [{ required: true, message: "不能为空", trigger: "change" }],
        },
      },
      edit: {
        visible: false,
        data: {
          id: null,
          label: "",
          status: "1",
          ip: "",
          installMode: 0,
          description: "",
        },
        rules: {
          ip: [
            {
              required: true,
              message: "不能为空",
              trigger: ["blur", "change"],
              validator: validateIp,
            },
          ],
          label: [{ required: true, message: "不能为空", trigger: "change" }],
        },
      },
      // sampling指标采集dialog -- start
      samplingDialogVisible: false,
      samplingDialogLoading: false,
      samplingForm: getDefaultSamplingForm(),
      samplingFormRules: {},
      // sampling指标采集dialog -- end
      // trap接收设置dialog -- start
      trapReceiveDialogVisible: false,
      trapReceiveDialogLoading: false,
      trapReceiveForm: getDefaultTrapReceiveForm(),
      trapReceiveFormRules: {
        port: {
          type: "array",
          required: true,
          message: "不能为空",
          trigger: "change",
        },
      },
      // trap接收设置dialog -- end
      // syslog接收设置dialog -- start
      syslogReceiveForm: getDefaultSyslogReceiveForm(),
      syslogReceiveFormRules: {
        port: {
          type: "array",
          required: true,
          message: "不能为空",
          trigger: "change",
        },
        conditions: [
          {
            required: false,
            message: "不能为空",
            trigger: "blur",
            validator: this.validateParams,
          },
        ],
      },
      trapReceivePortOpts: [{ label: "162", value: "162" }],
      syslogReceivePortOpts: [{ label: "514", value: "514" }],
      typeOptions: syslogType,
      levelOptions: syslogLevel,
      meta: "all",
      allLevel: false,
      allType: true,
      resourceNameLabelMap: {},
      // syslog接收设置dialog -- end
      // 执行后服务需要一段时间才能完成启动/停止，状态是通过时间来计算的，后端没法依据事件消息主动通知前端，前端可以按照一定频率刷新该页面
      isOpenBeeper: false, // 是否开启轮询页面列表的定时器
      changingStatusItemsMap: new Map(), // 正在启动/停止的服务列表，key: 服务id, value: 对象数据
      debounceUtil: new DebounceUtil(),
    };
  },
  methods: {
    async loadPage() {
      const config = {
        pageNum: 1,
        pageSize: 1000000,
      };

      const { success, rows, total, message } = await querySamplingPage({
        config,
      });

      if (success) {
        this.page = rows;
        this.tableConfig.total = total;

        // 是否有一些服务正在开启或关闭中
        const { ifSomeChanging } = isSomeChanging({
          rows,
          changingStatusItemsMap: this.changingStatusItemsMap,
          removeFromChangingMap,
        });

        this.isOpenBeeper = ifSomeChanging;
      } else {
        this.$error("查询失败", message);
      }
    },
    refreshPage() {
      this.loadPage();
    },
    initDebounce() {
      this.debounceUtil.add(this.refreshPage, 2000);
    },
    destroyDebounce() {
      this.debounceUtil.removeAll();
      this.debounceUtil = null;
    },
    handleInstallModeChange({ data, value }) {
      // 非分布式部署时
      if (value === 0) {
        data.ip = "127.0.0.1";
      } else {
        data.ip = "";
      }
    },
    addClick() {
      this.add.visible = true;

      this.handleInstallModeChange({
        data: this.add.data,
        value: this.add.data.installMode,
      });
    },
    confirmAdd() {
      this.$refs.add.validate((valid, params) => {
        if (valid) {
          const data = { ...this.add.data };
          appAccoutService
            .create(data)
            .then((res) => {
              if (res.status == 200) {
                this.loadPage();
                this.$success("保存成功");
                this.closeAdd();
              } else {
                this.$error("保存失败", res);
              }
            })
            .catch((err) => {
              this.$error("保存失败", err);
            });
        }
      });
    },
    closeAdd() {
      this.add.visible = false;
      this.$refs.add.resetFields();
    },
    openEdit(row) {
      appAccoutService
        .get(row.id)
        .then((res) => {
          if (res.status == 200) {
            this.edit.data = res.data;
            this.edit.visible = true;
            this.$addToWatchMap({ props: ["edit.data"] });
          } else {
            this.$error("查询失败", res);
          }
        })
        .catch((err) => {
          this.$error("查询失败", err);
        });
    },
    confirmEdit() {
      this.$refs.edit.validate(async(valid, params) => {
        if (valid) {
          const { success, message } = await updateSampling({ data: this.edit.data });

          if (success) {
            this.$success("更新成功");
            this.closeEdit({ needValidate: false });
            this.loadPage();
          } else {
            this.$errorTip(message);
          }
        }
      });
    },
    async closeEdit(args = {}) {
      const { needValidate = true } = args;

      if (needValidate) {
        if (this.unsaveObj[`edit.data`]) {
          const { action } = await this.$commonHiteConfirm({
            text: "有数据未保存，要返回吗?",
          });

          if (action !== "confirm") return;
        }
      }

      this.$deleteUnwatchMap({ props: ["edit.data"] });

      this.edit.visible = false;
      this.$refs.edit.resetFields();
    },
    deleteOne(row) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        cancelButtonClass: "el-button--mini",
        confirmButtonClass: "el-button--mini",
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning",
      })
        .then(() => {
          appAccoutService
            .deletes(row.id)
            .then((res) => {
              if (res.status == 200) {
                this.loadPage();
                this.$success("删除成功");
              } else {
                this.$error("删除失败", res);
              }
            })
            .catch((err) => {
              this.$error("删除失败", err);
            });
        })
        .catch((err) => {});
    },
    getTramAlarmStatusColor(status) {
      if (status === "1") {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getStatusColor({ value }) {
      if (value === "1") {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getStatusText({ value }) {
      if (value === "1") {
        return "启用";
      } else {
        return "停用";
      }
    },
    getChildTablePage(expand) {
      let memberList = getArray(expand.row.memberList);

      memberList = memberList.map((item) => {
        item = JSON.parse(JSON.stringify(item));

        switch (item.type) {
          case "sampling":
            item.name = "指标采集";
            break;
          default:
            item.name = "日志采集";
            break;
        }

        item._manageRange = getManageRange({
          samplingRow: expand.row,
          serviceRow: item,
          resourceNameLabelMap: this.resourceNameLabelMap,
        });

        item._parentRow = expand.row;

        return item;
      });

      return memberList;
    },
    resourceInfo(res) {
      res.forEach((item) => {
        this.resourceNameLabelMap[item.name] = item.label;
        if (item.children && item.children.length > 0) {
          this.resourceInfo(item.children);
        }
      });
    },
    // 点击“高级设置”
    advancedSettings(row) {
      const { type } = row;

      if (type === "sampling") {
        this.showSamplingDialog(row);
      } else {
        this.showTrapReceive(row);
      }
    },
    // 指标采集dialog show
    showSamplingDialog(row) {
      this.$refs?.samplingForm?.clearValidate();

      const {
        _parentRow: { appId },
      } = row;
      this.samplingDialogVisible = true;
      this.samplingDialogLoading = true;

      appAccoutService
        .getSamplingInfo(appId)
        .then((res) => {
          if (res.status == 200) {
            const { data } = res;

            if (!data) {
              this.samplingForm = { ...this.samplingForm, id, appId };
              return;
            }

            const metaClassList = getArray(data.metaClassList);
            data.metaClassList = metaClassList;

            this.samplingForm = data;
          } else {
            this.cancelSamplingReceive();
            this.$errorTip(res.message);
          }
        })
        .catch(() => {
          this.cancelSamplingReceive();
        })
        .finally(() => {
          this.samplingDialogLoading = false;
        });
    },
    // 指标采集dialog确认
    confirmSamplingReceive() {
      this.$refs.samplingForm.validate((valid) => {
        if (!valid) return;

        const form = { ...this.samplingForm };

        appAccoutService.updateSamplingInfo(form).then((res) => {
          if (res.status === 200) {
            this.$message({
              message: "保存成功",
              type: "success",
            });
            this.loadPage();
            this.cancelSamplingReceive();
          } else {
            this.$errorTip(res.message);
          }
        });
      });
    },
    // 指标采集dialog取消
    cancelSamplingReceive() {
      this.samplingDialogVisible = false;
    },
    samplingDialogClosed() {
      this.samplingForm = getDefaultSamplingForm();
    },
    // trap接收dialog show
    showTrapReceive(row) {
      this.$refs?.trapReceiveForm?.clearValidate();
      this.$refs?.syslogReceiveForm?.clearValidate();

      const {
        _parentRow: { appId },
        id,
      } = row;
      this.trapReceiveDialogVisible = true;
      this.trapReceiveDialogLoading = true;

      const trapPromise = appAccoutService.getTrapInfo(appId).then((res) => {
        if (res.status == 200) {
          const { data } = res;

          if (!data) {
            this.trapReceiveForm = { ...this.trapReceiveForm, appId };
            return;
          }

          const enable = Boolean(data.enable);
          const port = splitString({ data: data.port });
          const ip = splitString({ data: data.ip });

          this.trapReceiveForm = { ...res.data, enable, port, ip };
        } else {
          this.cancelTrapReceive();
          this.$errorTip(res.message);
        }
      });

      const syslogPromise = appAccoutService
        .getSyslogInfo(appId)
        .then((res) => {
          if (res.status == 200) {
            const { data } = res;

            if (!data) {
              this.syslogReceiveForm = { ...this.syslogReceiveForm, appId };
              return;
            }

            const enable = Boolean(data.enable);
            const level = splitString({ data: data.level });
            const type = splitString({ data: data.type });
            const ip = splitString({ data: data.ip });
            const port = splitString({ data: data.port });

            this.allLevel = level.length === this.levelOptions.length;
            this.allType = type.length === this.typeOptions.length;
            this.syslogReceiveForm = {
              ...res.data,
              enable,
              level,
              type,
              port,
              ip,
            };
          } else {
            this.cancelTrapReceive();
            this.$errorTip(res.message);
          }
        });

      const promiseList = [trapPromise, syslogPromise];

      Promise.all(promiseList)
        .catch((error) => {
          console.error(error.message);
          this.cancelTrapReceive();
        })
        .finally(() => {
          this.trapReceiveDialogLoading = false;
        });
    },
    validateTrapForm() {
      return new Promise((resolve) =>
        this.$refs.trapReceiveForm.validate((valid) => resolve(valid))
      );
    },
    validateSyslogForm() {
      return new Promise((resolve) =>
        this.$refs.syslogReceiveForm.validate((valid) => resolve(valid))
      );
    },
    validate() {
      const trapPromise = this.validateTrapForm();
      const syslogPromise = this.validateSyslogForm();

      return Promise.all([trapPromise, syslogPromise]).then(
        ([trapValid, syslogValid]) => {
          return trapValid && syslogValid;
        }
      );
    },
    // trap接收dialog确认
    async confirmTrapReceive() {
      const valid = await this.validate();
      if (!valid) return;

      const trapReceiveForm = { ...this.trapReceiveForm };
      trapReceiveForm.port = trapReceiveForm.port.join(",");
      trapReceiveForm.ip = trapReceiveForm.ip.join(",");

      const trapPromise = appAccoutService.updateTrapInfo(trapReceiveForm);

      const syslogReceiveForm = { ...this.syslogReceiveForm };
      syslogReceiveForm.type = syslogReceiveForm.type.join(",");
      syslogReceiveForm.level = syslogReceiveForm.level.join(",");
      syslogReceiveForm.ip = syslogReceiveForm.ip.join(",");
      syslogReceiveForm.port = syslogReceiveForm.port.join(",");

      const syslogPromise =
        appAccoutService.updateSyslogInfo(syslogReceiveForm);

      const promiseList = [trapPromise, syslogPromise];

      Promise.all(promiseList)
        .then(([trapRes, syslogRes]) => {
          let message = [];

          if (trapRes.status !== 200) {
            message.push("trap设置保存失败：" + trapRes.message);
          }

          if (syslogRes.status !== 200) {
            message.push("syslog设置保存失败：" + syslogRes.message);
          }

          if (trapRes.status === 200 && syslogRes.status === 200) {
            this.$message({
              message: "保存成功",
              type: "success",
            });
            this.loadPage();
            this.cancelTrapReceive();
          } else {
            this.$errorTip(message.join(","));
          }
        })
        .catch((error) => {
          this.$errorTip(error.message);
        });
    },
    // trap接收dialog取消
    cancelTrapReceive() {
      this.trapReceiveDialogVisible = false;
      this.trapReceiveDialogClosed();
    },
    trapReceiveDialogClosed() {
      this.trapReceiveForm = getDefaultTrapReceiveForm();
      this.syslogReceiveForm = getDefaultSyslogReceiveForm();
    },
    changeCondition(data) {
      this.syslogReceiveForm.conditions = data;
    },
    getIpReadonly(args = {}) {
      const { data = {} } = args;
      const { installMode } = data;
      const readonly = installMode === 0;

      return [readonly, readonly, readonly, readonly];
    },
    chooseAll(type) {
      if (type === "level") {
        if (this.allLevel) {
          this.syslogReceiveForm.level = this.levelOptions.map((item, index) =>
            index.toString()
          );
        } else {
          this.syslogReceiveForm.level = [];
        }
      }

      if (type === "type") {
        if (this.allType) {
          this.syslogReceiveForm.type = this.typeOptions.map((item, index) =>
            index.toString()
          );
        } else {
          this.syslogReceiveForm.type = [];
        }
      }
    },
    checkLevel(checked) {
      this.allLevel = checked.length === this.levelOptions.length;
    },
    checkType(checked) {
      this.allType = checked.length === this.typeOptions.length;
    },
    validateParams(rule, value, callback) {
      const { required, message } = rule;

      if (required && !value) {
        return callback(message);
      } else {
        value.forEach((item) => {
          if (!item.params) {
            return callback("阈值不能为空");
          }
        });
      }
      callback();
    },
    async changeStatus(row) {
      const data = {
        ...row,
        status: row.status === "1" ? "0" : "1",
      };
      const typeCN = data.status === "1" ? "启用" : "停用";
      const { success, message } = await updateSampling({ data });

      if (success) {
        this.$success(`${typeCN}成功`);
        this.loadPage();

        const memberList = getArray(row.memberList);

        memberList.forEach((member) => {
          // 正在启动/停止的服务列表，添加该服务
          addToChangingMap({
            row: { ...member, runningStatus: data.status },
            changingStatusItemsMap: this.changingStatusItemsMap,
          });
        });
      } else {
        this.$errorTip(message);
      }
    },
    // 跳转到采集器管理页面
    toSamplingManagementPage(row = {}) {
      let { ip } = row;

      if (!ip) {
        return;
      }

      const localIps = ["127.0.0.1", "localhost"];
      if (localIps.includes(ip)) {
        ip = window.location.hostname;
      }

      window.open(`http://${ip}:8088`, "_blank");
    },
    async startServiceStatus(row) {
      const { id: memberId } = row;

      const { success, message } = await updateMember({
        query: { memberId, status: "1" },
      });

      if (success) {
        this.$success(`启动成功`);
        this.loadPage();

        // 正在启动/停止的服务列表，添加该服务
        addToChangingMap({
          row: { ...row, runningStatus: "1" },
          changingStatusItemsMap: this.changingStatusItemsMap,
        });
      } else {
        this.$error(`启动失败`, message);
      }
    },
    async stopServiceStatus(row) {
      const { id: memberId } = row;

      const { success, message } = await updateMember({
        query: { memberId, status: "0" },
      });

      if (success) {
        this.$success(`停用成功`);
        this.loadPage();

        // 正在启动/停止的服务列表，添加该服务
        addToChangingMap({
          row: { ...row, runningStatus: "0" },
          changingStatusItemsMap: this.changingStatusItemsMap,
        });
      } else {
        this.$error(`停用失败`, message);
      }
    },
    async restart(row) {
      const { id: memberId } = row;

      const { success, message } = await restartMember({ query: { memberId } });

      if (success) {
        this.$success("重启成功");
        this.loadPage();
      } else {
        this.$error("重启失败", message);
      }
    },
  },
};
