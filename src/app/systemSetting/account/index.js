import accountService from "@/api/systemSetting/account/accountService";
import {validatePassword, validatePwdExpired} from "@/utils/validate";
import {getArray} from "@/utils/index";
import handleClipboard from "@/utils/clipboard";
import UploadExcel from '@/components/element-admin/UploadExcel/index.vue'
import ImportDialog from "./components/importDialog/index.vue";
import {
  timePickerOptions,
  getImportDialogConfig,
  label2KeyForImport,
  filterLabel2Key,
  filterColumns,
} from "./utils/config";
import {formatImportList} from "./utils/format";
import {getAccountsMap, exportAccounts} from "./utils/request";
import HiteInputNumber from "@/components/hite/input-number/main.vue";

export default {
  name: 'account',
  components: {HiteInputNumber, UploadExcel, ImportDialog},
  data() {
    return {
      rules: {
        password: [
          {required: true, message: "密码不能为空", trigger: ["blur", "change"]},
          {validator: validatePassword, trigger: ["blur", "change"]}
        ],
        pwdExpired: [
          {validator: validatePwdExpired, trigger: ["blur", "change"]}
        ],
      },
      dialogVisible: false,
      dialogId: -1,
      showPwd: false,
      showUpdatePwd: false,
      showConfirmPwd: false,
      form: {
        id: -1,
        password: '',
        pwdExpired: null,
        lastPwdExpired: null,
      },

      tokenSettingDialogVisible: false,
      tokenSettingForm: {
        id: -1,
        tokenSeconds: -1
      },
      tokenSettingRules: {
        tokenSeconds: [
          {required: true, message: "TOKEN有效期不能为空", trigger: ["blur", "change"]}
        ]
      },

      generateTokenDialogVisible: false,
      generateTokenForm: {
        token: ""
      },

      timePickerOptions,
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "account_change"
        },
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if (column.property == 'status') {
            if (row.status == "1") {
              return {color: "#59E443"}
            } else {
              return {color: "#E46043"}
            }
          }
        },
        columns: [
          {
            name: "name",
            label: "账户",
            width: 100,
            type: "router",
            router: {name: "accountInfo", params: "id"}
          },
          {name: "status", label: "状态", width: 60, type: 'template', enum: "sso_account_status"},
          {name: "mobile", label: "手机号", width: 110},
          {
            name: "userName",
            label: "人员",
            search: false,
            sortable: false,
            width: 100,
            type: "router",
            router: {name: "personDetail", params: {paramKey: "id", key: "userId"}}
          },
          {name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true},
          {name: "pwdExpired", label: "密码过期时间", type: "template", width: 180},
          {name: "updatedTime", label: "更新时间", type: Date, width: 180}
        ],
        operation: {
          actions: [
            {
              name: "edit",
              label: "编辑",
              icon: "edit",
              permission: "sso:account:edit",
              act: this.accountEdit,
              validate: (row, index) => {
                return row.status == "1" && row.flag == "1";
              }
            },
            {
              name: "lock",
              label: "锁定",
              icon: "account-lock",
              permission: "sso:account:edit",
              act: this.lockUnlockStatus,
              validate: (row, index, action) => {
                // 如果当前已锁定，那么不需要展示锁定按钮，而应该展示解锁按钮
                if (["2"].includes(row.status)) {
                  action.hide = true;
                }

                const ifSelf = row.id === this.$store.getters.userInfo.id;
                const ifAccountNormal = row.status == "1";
                const ifAdminAccount = row.type === "1";

                if (ifAdminAccount) {
                  return false;
                } else {
                  return ifAccountNormal && !ifSelf;
                }
              }
            },
            {
              name: "unLock",
              label: "解锁",
              icon: "account-unlock",
              permission: "sso:account:edit",
              act: this.lockUnlockStatus,
              validate: (row, index, action) => {
                // 如果当前没有锁定或者过期，那么不需要展示解锁按钮，而应该展示锁定按钮
                if (["1"].includes(row.status)) {
                  action.hide = true;
                }
                return row.status == "2" && row.id !== this.$store.getters.userInfo.id;
              }
            },
            {
              name: "reset",
              label: "重置密码",
              icon: "account-resetpasswd",
              permission: "sso:account:edit",
              act: this.openResetDialog
            },
            // {
            //   name: "setTokenSeconds",
            //   label: "TOKEN设置",
            //   icon: "&#xe68c;",
            //   permission: "sso:account:edit",
            //   act: this.openTokenSettingDialog,
            //   validate: (row, index, action) => {
            //     if (this.$$hiteConfig.loginMode === 'outer') { //单点登录模式与token登录互斥
            //       action.hide = true;
            //     }
            //     if (row.flag === '0') {  //预置账户不允许开启token访问
            //       action.hide = true;
            //     }
            //     return !action.hide;
            //   }
            // },
            // {
            //   name: "generateToken",
            //   label: "生成TOKEN",
            //   icon: "&#xe67e;",
            //   permission: "sso:account:edit",
            //   act: this.generateToken,
            //   validate: (row, index, action) => {
            //     if (this.$$hiteConfig.loginMode === 'outer') { //单点登录模式与token登录互斥
            //       action.hide = true;
            //     }
            //     if (row.flag === '0') {  //预置账户不允许开启token访问
            //       action.hide = true;
            //     }
            //     return !action.hide && row.tokenSeconds >= 0;
            //   }
            // },
            {
              name: "del",
              label: "删除",
              icon: "delete",
              permission: "sso:account:del",
              act: this.accountDel,
              validate: (row, index) => {
                return row.flag == "1" && row.id !== this.$store.getters.userInfo.id;
              }
            }
          ],
          width: this.$$hiteConfig.loginMode !== 'outer' ? 175 : 130
        },
        sort: {column: 'updatedTime', order: 'desc'},
      },
      page: [],
      currentSearchModel: {},
      exportResourceLoading: false,
      importBtnLoading: false,
      importDialogConfig: getImportDialogConfig(),
      cfmLoading: false,
    }
  },
  created() {
    // if (this.$$hiteConfig.loginMode !== 'outer') {
    //   this.tableConfig.columns.splice(6, 0, {name: "tokenSeconds", label: "TOKEN有效期", type: "template", width: 80})
    // }
  },
  methods: {
    loadPage(config) {
      this.currentSearchModel = JSON.parse(JSON.stringify(config));

      accountService.queryAccount(config).then(res => {
        if (res.status == 200) {
          const rows = getArray(res.data.rows);
          this.page = rows.map((item) => {
            item = {...item};

            if (item.pwdExpired) {
              item.pwdExpired = Number(item.pwdExpired);
            }

            return item;
          });
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    lockUnlockStatus(row) {
      this.$hiteConfirm(`确认${row.status == 1 ? "锁定" : "解锁"}账户吗?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        let temp = ''
        if (row.status == "1")
          temp = "2"
        else temp = "1"
        accountService.accountStatus(row.id, temp).then(res => {
          if (res.status === 200) {
            this.$message({
              message: row.status == 1 ? '锁定成功' : '解锁成功',
              type: 'success'
            });
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: (row.status == 1 ? '锁定失败：' : '解锁失败：') + res.message,
            //   type: 'error'
            // });
            this.$errorTip((row.status == 1 ? '锁定失败：' : '解锁失败：') + res.message);
          }
        })
      })
    },
    accountDelAll() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }

      let ifExistAdmin = false;
      let ifExistSelf = false;

      selection = selection.filter((sel) => {
        // 是否自定义
        const ifCustom = sel.flag == "1";
        // 是否不是当前账号
        const ifNotSelf = sel.id !== this.$store.getters.userInfo.id;

        ifExistAdmin = ifExistAdmin || !ifCustom;
        ifExistSelf = ifExistSelf || !ifNotSelf;

        return ifCustom && ifNotSelf;
      })
      if (selection.length === 0) {
        const messageList = [];

        if (ifExistAdmin) {
          messageList.push('系统账户');
        }

        if (ifExistSelf) {
          messageList.push('当前账户');
        }

        this.$errorTip(`${messageList.join("或")}，不能进行删除`);
        return
      }

      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        accountService.deleteAccount(this.multipleSelection).then(res => {
          if (res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:' + res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    accountDel(row) {
      if (row.flag == '0') {
        this.$message({
          message: '账户是系统账户，不能删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        accountService.deleteAccount([row.id]).then(res => {
          if (res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:' + res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    changeStatusColor(status) {
      if (status == "1") return "green-column";
      else return "red-column";
    },
    pwdExpiredCls({pwdExpStatus}) {
      let cls = [];

      if (pwdExpStatus == "1") {
        cls.push("red-column");
      }

      return cls.join(" ");
    },
    accountAdd() {
      return this.$toPage("accountAdd")
    },
    accountEdit(row) {
      return this.$toPage({
        name: "accountEdit",
        params: {
          id: row["id"],
        },
      })
    },
    openResetDialog(row, index) {
      this.dialogVisible = true;
      this.form.id = row.id;

      if (row.pwdExpired) {
        this.form.lastPwdExpired = this.__formatTime(
          +row.pwdExpired,
          "YYYY-MM-DD HH:mm:ss"
        );
      } else {
        this.form.lastPwdExpired = "未设置";
      }
    },
    closeResetDialog() {
      this.dialogVisible = false;
      this.form = {
        id: -1,
        password: '',
        pwdExpired: null,
        lastPwdExpired: null,
      };
    },
    async importSuccess(data) {
      this.importBtnLoading = true;

      const label2Key = filterLabel2Key({
        header: data.header,
        label2Key: label2KeyForImport,
      })
      const results = getArray(data.results);
      const {success: accountSuccess, accountsMap, accountMessage} = await getAccountsMap();

      if (!accountSuccess) {
        this.$errorTip(`获取账户信息失败：${accountMessage}`);
        this.importBtnLoading = false;
        return;
      }

      const {formatedList} = formatImportList({
        list: results,
        label2Key,
        accountsMap,
      });

      this.importDialogConfig.tableConfig.columns = filterColumns({
        columns: this.importDialogConfig.tableConfig.columns,
        label2Key,
      });

      this.importDialogConfig.list = formatedList;
      this.importDialogConfig.visible = true;

      this.importBtnLoading = false;
    },
    closeImportDialog() {
      this.importDialogConfig = getImportDialogConfig();
    },
    async exportResource() {
      this.exportResourceLoading = true;

      const {success, message} = await exportAccounts({
        config: this.currentSearchModel,
      });

      if (success) {
        this.$success("导出成功");
      } else {
        this.$errorTip("导出失败：" + message);
      }

      this.exportResourceLoading = false;
    },
    confirmPassword() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          const {id, password, pwdExpired} = this.form;
          const data = {accountId: id, password, pwdExpired};

          this.cfmLoading = true;

          try {
            const res = await accountService.resetAccountPassword(data);

            if (res.status === 200) {
              this.$message({
                message: "重置密码成功",
                type: "success",
              });
              this.closeResetDialog();
              this.$refs.table.reloadData();
            } else {
              this.$errorTip(res.message);
            }
          } catch (err) {
            this.$errorTip(err);
          }

          this.cfmLoading = false;
        }
      });
    },
    openTokenSettingDialog(row, index) {
      this.tokenSettingDialogVisible = true;
      this.tokenSettingForm.id = row.id;
      this.tokenSettingForm.tokenSeconds = row.tokenSeconds;
    },
    closeTokenSettingDialog() {
      this.tokenSettingDialogVisible = false;
      this.tokenSettingForm = {
        id: -1,
        tokenSeconds: -1
      };
    },
    saveTokenSeconds() {
      this.$refs.tokenSettingForm.validate(async (valid) => {
        if (valid) {
          const {id, tokenSeconds} = this.tokenSettingForm;
          this.cfmLoading = true;
          try {
            const res = await accountService.setTokenSeconds(id, tokenSeconds);
            if (res.status === 200) {
              this.$message({
                message: "TOKEN设置成功",
                type: "success",
              });
              this.closeTokenSettingDialog();
              this.$refs.table.reloadData();
            } else {
              this.$errorTip(res.message);
            }
          } catch (err) {
            this.$errorTip(err);
          }
          this.cfmLoading = false;
        }
      });
    },
    generateToken(row, index) {
      (async () => {
        try {
          this.cfmLoading = true;
          const res = await accountService.generateToken(row.id);
          if (res.status === 200) {
            this.generateTokenForm.token = res.data
            this.generateTokenDialogVisible = true;
          } else {
            this.$errorTip(res.message);
          }
        } catch (err) {
          this.$errorTip(err);
        }
        this.cfmLoading = false;
      })();
    },
    closeGenerateTokenDialog() {
      this.generateTokenDialogVisible = false;
      this.generateTokenForm = {
        token: ""
      };
    },
    copyToken(event) {
      handleClipboard(this.generateTokenForm.token, event);
    },
  },
};





