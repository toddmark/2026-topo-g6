import appAccoutService from "@/api/systemSetting/account/appAccount.js";
import { validateIp } from "@/components/hite/ip/rule";
import { splitString, getArray } from "@/utils/index";
import conditionTableVue from "@/app/monitor/moSetting/syslogSetting/conditionTable";
import metaResource from "@/app/components/meta/resource/index.vue";
import { syslogLevel, syslogType } from "./constant";
import { getDefaultSamplingForm, getDefaultTrapReceiveForm, getDefaultSyslogReceiveForm } from "./utils";
import { updateSampling } from "./utils/request";

export default {
  name: 'sampling',
  components: {
    metaResource,
    conditionTableVue,
  },
  computed: {
    trapReceivePortOpts() {
      const { port } = this.trapReceiveForm;
      return port.map((portString) => {
        return { label: portString, value: portString };
      });
    },
    syslogReceivePortOpts() {
      const { port } = this.syslogReceiveForm;
      return port.map((portString) => {
        return { label: portString, value: portString };
      });
    },
    ifMetaCustom() {
      return this.meta === "custom";
    },
  },
  created() {
    this.loadPage();
  },
  mounted() {
    const resourceRoot = this.__getMetaClass("Resource")
    if(resourceRoot) {
      this.resourceInfo([resourceRoot])
    }
  },
  data() {
    return {
      tableConfig: {
        selectMode: "",
        columns: [
          { name: 'arrow', label: "", type: 'expand', sortable: false, width: 50 },
          { name: "appId", label: "采集器标识", width: 250, widthFixed: true },
          { name: "label", label: "采集器名称", width: 200, widthFixed: true },
          { name: "ip", label: "IP地址",  width: 150, type:"IP", widthFixed: true},
          { name: "status", label: "管理状态", type: "template", width: 120 },
          { name: "runningStatus", label: "运行状态", type: "template", width: 120 },
          { name: "description", label: "描述", width: 350 },
          // { name: "type", label: "类型", type: "enum", options: [{ value: "sampling", label: "采集器" }, { value: "trap", label: "Trap接收器" }], width: 120, widthFixed: true },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          // { name: "lastTime", label: "最近访问时间", type: Date, width: 180, widthFixed: true },
          // { name: "lastLogin", label: "最近登录时间", type: Date, width: 180, widthFixed: true },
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
            { label: "修改", icon: "edit", permission: "monitor:sampling:add", act: this.openEdit },
            {
              label: "删除", icon: "delete", permission: "monitor:sampling:add", hide:true, act: this.deleteOne, validate: (row, index) => {
                return row.flag == "1";
              }
            }]
        },
        defaultExpandAll: true,
        cacheExpandedRows: true,
        cacheExpandedRowsKey: "id",
      },
      childTableConfig: {
        selectMode: "",
        columns: [
          { name: "name", label: "服务名称", width: 250, widthFixed: true },
          { name: "enable", label: "接收状态", type: "template", width: 100, widthFixed: true },
          { name: "_ipRange", label: "IP范围", width: 250, widthFixed: true },
          { name: "_resourceClass", label: "资源类型", type: "meta", width: 350, widthFixed: true },
          { name: "description", label: "描述", width: 350 },
        ],
        operation:{
          width: 71,
          actions: [
            {name: "setting", label: "高级设置", icon: "setting", permission: "monitor:sampling:add", act: this.advancedSettings, hide: true, validate: (row, index) => {
              if (row.appId === "default-sampling") {
                return row.type !== "sampling"
              }

              return true;
            }}
          ]
        },
      },
      page: [],
      add: {
        visible: false,
        data: { label: "", status: "1", ip: "", description: "" },
        rules: {
          ip: [
            { required: true, message: '不能为空', trigger: ['blur', 'change'], validator: validateIp }
          ],
          label: [
            { required: true, message: '不能为空', trigger: 'change' }
          ],
        },
      },
      edit: {
        visible: false,
        data: { id: null, label: "", status: "1", ip: "", description: "" },
        rules: {
          ip: [
            { required: true, message: '不能为空', trigger: ['blur', 'change'], validator: validateIp }
          ],
          label: [
            { required: true, message: '不能为空', trigger: 'change' }
          ],
        }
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
        port: { type: "array", required: true, message: "不能为空", trigger: "change" },
      },
      // trap接收设置dialog -- end
      // syslog接收设置dialog -- start
      syslogReceiveDialogVisible: false,
      syslogReceiveDialogLoading: false,
      syslogReceiveForm: getDefaultSyslogReceiveForm(),
      syslogReceiveFormRules: {
        port: { type: "array", required: true, message: "不能为空", trigger: "change" },
        conditions: [
          {
            required: false,
            message: "不能为空",
            trigger: "blur",
            validator: this.validateParams,
          },
        ],
      },
      typeOptions: syslogType,
      levelOptions: syslogLevel,
      meta: "all",
      allLevel: false,
      allType: true,
      resourceNameLabelMap: {},
      // syslog接收设置dialog -- end
    }

  },
  methods: {
    loadPage() {
      const config = {
        pageNum: 1,
        pageSize: 1000000,
      };
      // config.type = "sampling";
      appAccoutService.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$error("查询失败", res);
        }
      })
    },
    addClick() {
      this.add.visible = true;
    },
    confirmAdd() {
      this.$refs.add.validate((valid, params) => {
        if (valid) {
          const data = {...this.add.data};
          appAccoutService.create(data).then(res => {
            if (res.status == 200) {
              this.loadPage();
              this.$success("保存成功");
              this.closeAdd();
            } else {
              this.$error("保存失败", res);
            }
          }).catch(err => {
            this.$error("保存失败", err);
          })
        }
      });
    },
    closeAdd() {
      this.add.visible = false;
      this.$refs.add.resetFields();
    },
    openEdit(row) {
      appAccoutService.get(row.id).then(res => {
        if (res.status == 200) {
          this.edit.data = res.data;
          this.edit.visible = true;
        } else {
          this.$error("查询失败", res);
        }
      }).catch(err => {
        this.$error("查询失败", err);
      })
    },
    confirmEdit() {
      this.$refs.edit.validate((valid, params) => {
        if (valid) {
          updateSampling({ data: this.edit.data })
            .then(() => {
              this.$success("更新成功");
              this.closeEdit();
              this.loadPage();
            })
            .catch((err) => {
              this.$error("更新失败", err);
            });
        }
      });
    },
    closeEdit() {
      this.edit.visible = false;
      this.$refs.edit.resetFields();
    },
    deleteOne(row) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        cancelButtonClass: "el-button--mini",
        confirmButtonClass: "el-button--mini",
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning"
      }).then(() => {
        appAccoutService.deletes(row.id).then(res => {
          if (res.status == 200) {
            this.loadPage();
            this.$success("删除成功");
          } else {
            this.$error("删除失败", res);
          }
        }).catch(err => {
          this.$error("删除失败", err);
        });
      }).catch(err => {
      });
    },
    getTramAlarmStatusColor(status) {
      if (status === "1") {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getTramEnableColor(row) {
      const { enable, type } = row;

      if (type === "sampling") {
        return "";
      }

      if (enable) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getTramEnableText(row) {
      const { enable, type } = row;

      if (type === "sampling") {
        return "-"
      }

      if (enable) {
        return "启用";
      } else {
        return "停用";
      }
    },
    getChildTablePage(expand) {
      let memberList = getArray(expand.row.memberList);

      memberList = memberList.map((item) => {
        item = JSON.parse(JSON.stringify(item));

        switch(item.type) {
          case "sampling":
            item.name = "指标采集";
            break;
          case "trap":
            item.name = "Trap采集";
            break;
          case "syslog":
            item.name = "Syslog采集";
            break;
        }

        item._parentRow = expand.row;
        item._ipRange = item.ipRange.join(", ") || "-";
        item._resourceClass = item.metaClassList.map((res) => {
          return this.resourceNameLabelMap[res];
        }).join(", ") || "-";

        return item;
      });

      return memberList;
    },
    resourceInfo(res) {
      res.forEach(item => {
        this.resourceNameLabelMap[item.name] = item.label;
        if (item.children && item.children.length > 0) {
          this.resourceInfo(item.children);
        }
      })
    },
    handleMetaChange() {
      this.samplingForm.metaClassList = [];
    },
    // 点击“高级设置”
    advancedSettings(row) {
      const { type } = row;

      if (type === "sampling") {
        this.showSamplingDialog(row);
      } else if (type === "trap") {
        this.showTrapReceive(row);
      } else if (type === "syslog") {
        this.showSyslogReceive(row);
      }
    },
    // 指标采集dialog show
    showSamplingDialog(row) {
      this.$refs?.samplingForm?.clearValidate();

      const { _parentRow: { appId } } = row;
      this.samplingDialogVisible = true;
      this.samplingDialogLoading = true;

      appAccoutService.getSamplingInfo(appId)
        .then((res) => {
          if (res.status == 200) {
            const { data } = res;

            if (!data) {
              this.samplingForm = { ...this.samplingForm, id, appId };
              return;
            };

            const metaClassList = getArray(data.metaClassList);
            data.metaClassList = metaClassList;

            const isMetaClsEmpty = data.metaClassList.length === 0;
            this.meta = isMetaClsEmpty ? "all" : "custom";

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

        const form = {...this.samplingForm};

        appAccoutService.updateSamplingInfo(form).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '保存成功',
              type: 'success'
            });
            this.loadPage();
            this.cancelSamplingReceive();
          } else {
            this.$errorTip(res.message)
          }
        })
      });
    },
    // 指标采集dialog取消
    cancelSamplingReceive() {
      this.samplingDialogVisible = false;
      this.meta = "all";
    },
    samplingDialogClosed() {
      this.samplingForm = getDefaultSamplingForm();
    },
    // trap接收dialog show
    showTrapReceive(row) {
      this.$refs?.trapReceiveForm?.clearValidate();

      const { _parentRow: { appId } } = row;
      this.trapReceiveDialogVisible = true;
      this.trapReceiveDialogLoading = true;

      appAccoutService.getTrapInfo(appId)
        .then((res) => {
          if (res.status == 200) {
            const { data } = res;

            if (!data) {
              this.trapReceiveForm = { ...this.trapReceiveForm, id, appId };
              return;
            };

            const enable = Boolean(data.enable);
            const port = splitString({ data: data.port });
            const ip = splitString({ data: data.ip });

            this.trapReceiveForm = { ...res.data, enable, port, ip };
          } else {
            this.cancelTrapReceive();
            this.$errorTip(res.message);
          }
        })
        .catch(() => {
          this.cancelTrapReceive();
        })
        .finally(() => {
          this.trapReceiveDialogLoading = false;
        });
    },
    // trap接收dialog确认
    confirmTrapReceive() {
      this.$refs.trapReceiveForm.validate((valid) => {
        if (!valid) return;

        const form = {...this.trapReceiveForm};
        form.port = form.port.join(',');
        form.ip = form.ip.join(',');

        appAccoutService.updateTrapInfo(form).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '保存成功',
              type: 'success'
            });
            this.loadPage();
            this.cancelTrapReceive();
          } else {
            this.$errorTip(res.message)
          }
        })
      });
    },
    // trap接收dialog取消
    cancelTrapReceive() {
      this.trapReceiveDialogVisible = false;
    },
    trapReceiveDialogClosed() {
      this.trapReceiveForm = getDefaultTrapReceiveForm();
    },
    // syslog接收dialog show
    showSyslogReceive(row) {
      this.$refs?.syslogReceiveForm?.clearValidate();

      const { _parentRow: { appId }, id, } = row;
      this.syslogReceiveDialogVisible = true;
      this.syslogReceiveDialogLoading = true;

      appAccoutService.getSyslogInfo(appId)
        .then((res) => {
          if (res.status == 200) {
            const { data } = res;

            if (!data) {
              this.syslogReceiveForm = { ...this.syslogReceiveForm, id, appId };
              return;
            };

            const enable = Boolean(data.enable);
            const level = splitString({ data: data.level });
            const type = splitString({ data: data.type });
            const ip = splitString({ data: data.ip });
            const port = splitString({ data: data.port });

            this.allLevel = level.length === this.levelOptions.length;
            this.allType = type.length === this.typeOptions.length;
            this.syslogReceiveForm = { ...res.data, enable, level, type, port, ip };
          } else {
            this.cancelSyslogReceive();
            this.$errorTip(res.message);
          }
        })
        .catch(() => {
          this.cancelSyslogReceive();
        })
        .finally(() => {
          this.syslogReceiveDialogLoading = false;
        });
    },
    // syslog接收dialog确认
    confirmSyslogReceive() {
      this.$refs.syslogReceiveForm.validate((valid) => {
        if (!valid) return;

        const form = {...this.syslogReceiveForm};
        form.type = form.type.join(',');
        form.level = form.level.join(',');
        form.ip = form.ip.join(',');
        form.port = form.port.join(',');

        appAccoutService.updateSyslogInfo(form).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '保存成功',
              type: 'success'
            });
            this.loadPage();
            this.cancelSyslogReceive();
          } else {
            this.$errorTip(res.message)
          }
        })
      });
    },
    // syslog接收dialog取消
    cancelSyslogReceive() {
      this.syslogReceiveDialogVisible = false;
    },
    syslogReceiveDialogClosed() {
      this.syslogReceiveForm = getDefaultSyslogReceiveForm();
    },
    changeCondition(data) {
      this.syslogReceiveForm.conditions = data;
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
        value.forEach(item => {
          if(!item.params) {
            return callback("阈值不能为空");
          }
        })
      }
      callback();
    },
    changeStatus(row) {
      const data = {
        ...row,
        status: row.status === "1" ? "0" : "1",
      };
      const typeCN = data.status === "1" ? "启用" : "停用";

      updateSampling({ data })
        .then(() => {
          this.$success(`${typeCN}成功`);
          this.loadPage();
        })
        .catch((err) => {
          this.$error(`${typeCN}失败`, err);
        });
    },
  },
};
