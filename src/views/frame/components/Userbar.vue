<template>
  <!-- <div class="userbar"> -->
  <div class="userbar-container">
    <div class="search-wrapper" @click="openNewDeviceDialog" v-show="showNewDeviceIcon">
      <i class="iconfont">&#xe6c3;</i>
    </div>
    <div class="search-wrapper" @click="openHelpCenterDialog">
      <i class="iconfont">&#xe683;</i>
    </div>
    <user-message></user-message>
    <div class="userbar-right">
      <div class="avatar-wraper" @click="openUserInfoDialog">
        <div class="avater-img">
          <hite-img :code="personForm.avatar" v-if="personForm.avatar" style="height: 100%; width: 100%;"/>
          <img referrerpolicy="no-referrer" src="@/icons/img/avatar.png" v-else style="width: 100%; height: 100%;"/>
        </div>
      </div>
      <el-dropdown>
        <span class="el-dropdown-link" style="padding-left: 6px; padding-right: 3px; cursor: pointer;">
          <i class="el-icon-caret-bottom" style="color: #E3E4EA;"></i>
        </span>
        <el-dropdown-menu slot="dropdown" class="user-setting">
          <el-dropdown-item @click.native="openUserInfoDialog">{{ userInfo.name }}</el-dropdown-item>
          <el-dropdown-item @click.native="dialogResetPasswordVisible=true">修改密码</el-dropdown-item>
          <el-dropdown-item @click.native="dialogUserPreferVisible=true">个人偏好</el-dropdown-item>
          <el-dropdown-item @click.native="dialogLicenseVisible=true">许可证</el-dropdown-item>
          <!-- <el-dropdown-item @click.native="showThemeChange = true">主题切换</el-dropdown-item> -->
          <el-dropdown-item @click.native="popLogout">注销</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
    <hite-dialog title="个人信息" class="common-dialog userbar-userInfo-dialog" :visible.sync="dialogUserInfoVisible"
                 width="600px" height="336px"
                 @close="dialogUserInfoVisible = false">
      <div class="dialog-wrapper" v-loading="dialogUserInfoLoading">
        <div class="tip-avatar">
          <div class="user-avatar">
            <hite-img :code="personForm.avatar" v-if="personForm.avatar" style="height: 100%; width: 100%;"/>
            <img referrerpolicy="no-referrer" src="@/icons/img/avatar.png" v-else style="width: 100%; height: 100%;"/>
          </div>
          <div class="user-sub-avatar">
            <svg-icon icon-class="female-logo" style="width: 100%; height: 100%;"
                      v-if="personForm.gender && personForm.gender === '2'"/>
            <svg-icon icon-class="male-logo" style="width: 100%; height: 100%;" v-else/>
          </div>
        </div>
        <hite-form :model="accountForm" :rules="accountFormRules" label-position="right" label-width="65px" ref="accountForm"
                   class="user-content-form">
          <hite-row>
            <hite-col :span="12">
              <hite-form-item class="person-form-item" label="账户">
                <hite-input
                  v-model="accountForm.name"
                  readonly="readonly"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item class="person-form-item" label="姓名">
                <hite-input
                  v-model="personForm.name"
                  readonly="readonly"
                >
                </hite-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="12">
              <hite-form-item class="person-form-item" label="角色">
                <hite-tooltip effect="dark" :content="rolesName" placement="top">
                  <div class="rolesName">
                    <span>{{ rolesName }}</span>
                  </div>
                </hite-tooltip>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item class="person-form-item" label="部门">
                <hite-org-input v-model="personForm.departmentId" readonly></hite-org-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="12">
              <hite-form-item class="person-form-item" label="手机号" prop="mobile">
                <hite-input
                  v-model="accountForm.mobile"
                  maxlength="11"
                  name="mobile"
                  type="text"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item class="person-form-item" label="邮箱" prop="email">
                <hite-input
                  v-model="accountForm.email"
                />
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer" v-loading="dialogUserInfoLoading" element-loading-text=" "
        element-loading-spinner=" ">
        <hite-button type="default" @click="closeUserInfoDialog">返回</hite-button>
        <hite-button :loading="dialogUserInfoCfmLoading" @click="dialogUserInfoCfm">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="修改密码" :visible.sync="dialogResetPasswordVisible" width="560px" height="336px"
                 @close="resetPasswordDialog">
      <div class="dialog-wrapper dialog-form">
        <div class="tip">
          <div class="tip-icon">
            <img src="@/icons/img/tips.png" style="width: 16px;height: 16px;vertical-align: middle;"/>
            <span class="tip-content">格式要求：字母(区分大小写)+数字+特殊字符组合的6-20位密码</span>
          </div>
        </div>
        <hite-form :model="form" :rules="rules" label-position="left" label-width="80px" ref="passform"
                   class="passwd-content-form">
          <hite-row>
            <hite-form-item label="原始密码" prop="old">
              <hite-input v-model="form.old" :type="showPwd? 'text': 'password'" placeholder="请输入">
                <svg-icon
                  :icon-class="!showPwd? 'eye-see': 'eye-hidden'"
                  :title="!showPwd ? '显示密码' : '隐藏密码'"
                  slot="suffix"
                  style="width: 16px; height: 16px"
                  :class-name="!showPwd? 'eye-see': 'eye-hidden'"
                  @click="showPwd = !showPwd"
                />
              </hite-input>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="更改密码" prop="password">
              <hite-input v-model="form.password" :type="showUpdatePwd? 'text': 'password'" placeholder="请输入">
                <svg-icon
                  :icon-class="!showUpdatePwd? 'eye-see': 'eye-hidden'"
                  :title="!showPwd ? '显示密码' : '隐藏密码'"
                  slot="suffix"
                  style="width: 16px; height: 16px"
                  :class-name="!showUpdatePwd? 'eye-see': 'eye-hidden'"
                  @click="showUpdatePwd = !showUpdatePwd"
                />
              </hite-input>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="重复密码" prop="confirmPwd">
              <hite-input v-model="form.confirmPwd" :type="showConfirmPwd? 'text': 'password'" placeholder="请输入">
                <svg-icon
                  :icon-class="!showConfirmPwd? 'eye-see': 'eye-hidden'"
                  :title="!showPwd ? '显示密码' : '隐藏密码'"
                  slot="suffix"
                  style="width: 16px; height: 16px"
                  :class-name="!showConfirmPwd? 'eye-see': 'eye-hidden'"
                  @click="showConfirmPwd = !showConfirmPwd"
                />
              </hite-input>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="resetPasswordDialog">取消</hite-button>
        <hite-button @click="confirmPassword">确定</hite-button>
      </div>
    </hite-dialog>
    <!-- <theme-change
      :visible="showThemeChange"
      @update:visible="newVal => showThemeChange = newVal"
      @confirm="newVal => showThemeChange = newVal"
      @close="newVal => showThemeChange = newVal"
    /> -->
    <hite-dialog title="许可证" :visible.sync="dialogLicenseVisible" width="560px" height="222px" @close="closeLicense">
      <div class="dialog-wrapper dialog-form">
        <div class="certificate-steps">
          <div class="step-item">
            <div class="step-item-line">
              <div class="step-item-line-ball">1</div>
            </div>
            <div class="step-item-text">
              <a style="color:#46A0FC; line-height: 24px;" @click="downloadCategory">点击</a><span
              style="line-height: 24px;">下载产品标识</span>
            </div>
          </div>
          <div class="step-item">
            <div class="step-item-line">
              <div class="step-item-line-ball">2</div>
            </div>
            <div class="step-item-text">
              <a style="color:#46A0FC; line-height: 24px;" @click="uploadFile">点击</a><span style="line-height: 24px;">上传许可证</span>
              <form ref="fileform" style="display: none;">
                <input type="file" ref="fileInput" accept=".lic" @change="fileChange"/>
              </form>
              <div class="file-list" v-if="confirmForm.fileName">
                <i class="el-icon-document"></i>
                <span>{{ confirmForm.fileName }}</span>
                <i class="file-success iconfont">&#xe63a;</i>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeLicense">取消</hite-button>
        <hite-button @click="confirmLicense">确定</hite-button>
      </div>
    </hite-dialog>
    <user-prefer :visible="dialogUserPreferVisible" @update:visible="newVal => dialogUserPreferVisible = newVal"
                 @close="newVal => dialogUserPreferVisible = newVal"/>
    <hite-dialog class="helper-center-dialog__userbar" title="搜索" :visible="showHelpCenterDialog" width="1000px"
                 :showClose="true" closeOnPressEscape :before-close="handleBeforeClose">
      <help-center v-if="showHelpCenterDialog" :keyword="keywordInUserbar" @select-card="handleCardSelect"/>
    </hite-dialog>
    <hite-dialog title="新设备发现" :visible.sync="newDeviceVisible" width="1275px" height="80%" @close="newDeviceVisible = false">
      <div class="dialog-wrapper rule-select" v-if="newDeviceVisible">
        <div class="dialog-table">
          <hite-main-table ref="newDeviceTable" :config="newDeviceTableConfig" :page="newDevicePage" @load="loadNewDevicePage" :searchBar="false">
            <template v-slot:row="data">
              <alarm-label v-if="data.column.name === 'level'" :value="data.row.level" />
              <hite-checkbox v-if="data.column.name == 'manualRecover'" v-model="data.row.manualRecover"
                disabled></hite-checkbox>
              <template v-if="data.column.name == 'indicator'">
                <span v-if="data.row.indicator">{{ data.row.indicator.label }}</span>
              </template>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="newDeviceVisible = false">关闭</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper type="websocket" topics="new_discovery_find" @beep="showNewDeviceIcon=true"></hite-beeper>
  </div>
</template>

<script>
import {mapGetters, mapState, mapActions} from 'vuex'
import Breadcrumb from '@/components/element-admin/Breadcrumb';
import Hamburger from '@/components/element-admin/Hamburger';
// import ThemeChange from './ThemeChange';
import UserPrefer from './UserPrefer.vue';
import UserMessage from './UserMessage.vue';
import HelpCenter from "@/app/components/HelpCenter/index.vue";
import personService from "@/api/systemSetting/person/personService.js";
import accountService from "@/api/systemSetting/account/accountService";
import userService from "@/api/userService.js";
import aboutService from "@/api/systemSetting/about/aboutService.js";
import newDeviceDervice from "@/api/monitor/newDeviceDervice.js";

export default {
  components: {
    Breadcrumb,
    Hamburger,
    // ThemeChange,
    UserPrefer,
    UserMessage,
    HelpCenter,
  },
  data() {
    const checkConfirmPwd = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入重复密码'));
      } else if (value !== this.form.password) {
        callback(new Error('重复密码与更改密码不一致！'));
      } else {
        callback();
      }
    };
    const checkWrongPwd = (rule, value, callback) => {
      if(this.form.oldWrongPwd === value){
        callback(new Error('原始密码错误'));
      }else{
        callback();
      }
    };
    return {
      name: '',
      form: {
        old: '',
        password: '',
        confirmPwd: '',
        oldWrongPwd: null
      },
      userInfo: {},
      personForm: {
        name: '',
        accountId: null,
        accountName: '',
        avatar: '',
        gender: '1',
        departmentId: null,
        idCard: null,
        address: '',
        residence: '',
      },
      accountForm: {
        email: null,
        mobile: null,
      },
      roles: [],
      accountFormRules: {
        mobile: [
          { required: true, message: "不能为空", trigger: "blur" },
          { min: 11, message: "不能为空", trigger: "blur" },
          {
            pattern: /^1[3-9][0-9]{9}$/,
            message: "手机号格式错误",
          }
        ],
        email: [
          { type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] },
        ],
      },
      rules: {
        old: [
          {required: true, message: '不能为空', trigger: 'blur'},
          {wrongPassword: true, trigger: 'change', validator: checkWrongPwd}
        ],
        password: [
          {required: true, message: '不能为空', trigger: 'blur'},
          {
            pattern: /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[@#$%^&*()_+!-]).{6,20}$/,
            message: "密码应当为字母(区分大小写)+数字+特殊字符组合的6-20位",
          }
        ],
        confirmPwd: [
          {required: true, trigger: 'blur', validator: checkConfirmPwd},
        ],
      },
      dialogResetPasswordVisible: false,
      dialogUserInfoVisible: false,
      dialogUserInfoLoading: false,
      dialogUserInfoCfmLoading: false,
      dialogUserPreferVisible: false,
      dialogLicenseVisible: false,
      showPwd: false,
      showUpdatePwd: false,
      showConfirmPwd: false,
      // showThemeChange: false,
      confirmForm: {
        fileName: ""
      },
      formData: null,
      newDeviceVisible: false,
      newDeviceTableConfig: {
        selectMode: false,
        rowKey: 'id',
        columns:[
          {
            name: "metaClass",
            label: "资源类型",
            type: "meta",
            width: 110,
          },
          {
            name: "label",
            label: "资源名称",
            width: 169,
          },
          {
            name: "ip",
            label: "IP地址",
            width: 150,
            type: "IP",
          },
          {
            name: "discoveryTime",
            label: "发现时间",
            type: "Date",
            width: 170,
            widthFixed: true,
          },
          { name: "source_type", 
            label: "来源", 
            search: false,
            type: "enum",
            options: [{value: 1, label: "新设备发现"}, {value: 2, label: "摄像头嗅探"}],
            width: 110
          },
          {
            name: "status",
            label: "状态",
            type: "enum",
            options: [{value: 0, label: "待确认"}, {value: 1, label: "已确认"}, {value: 2, label: "自动入库"}],
            width: 120,
            widthFixed: true,
            search: false,
          }
        
        ],
        operation:{
          width: 60,
          actions: [
            {name: "import", label: "入库", icon: "&#xe65c;", act: this.confirmNewDevice, validate: (row, index) => {
              return row.status == 0;
            }},
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      newDevicePage: [],
      showNewDeviceIcon: false
    }
  },
  computed: {
    ...mapState({
      showHelpCenterDialog: state => state.app.showHelpCenterDialog,
      keywordInUserbar: state => state.app.keywordInUserbar,
    }),
    ...mapGetters([
      'sidebar',
      'avatar',
      'device'
    ]),
    rolesName() {
      return this.roles.map((item) => item.label).join(",");
    },
  },
  created() {
    this.userInfo = this.$store.getters.userInfo
  },
  mounted() {
    this.getPersonInfo();
    this.fetchNewDevice()
  },
  methods: {
    ...mapActions({
      openHelpCenterDialog: 'app/openHelpCenterDialog',
      closeHelpCenterDialog: 'app/closeHelpCenterDialog',
      clearKeywordInUserbar: 'app/clearKeywordInUserbar',
    }),
    async openUserInfoDialog() {
      this.dialogUserInfoVisible = true;
      this.dialogUserInfoLoading = true;
      await this.getPersonInfo();
      this.dialogUserInfoLoading = false;
    },
    closeUserInfoDialog() {
      this.dialogUserInfoVisible = false;
      this.accountForm = {
        email: null,
        mobile: null,
      };
    },
    fetchNewDevice() {
      const config = { filters: [], pageNum: 1, pageSize: 1 }
      newDeviceDervice.queryNewDeviceList(config).then(res => {
        if (res.status === 200) {
          this.newDevicePage = res.data.rows
          if(this.newDevicePage.length > 0) {
            this.showNewDeviceIcon = true
          } else {
            this.showNewDeviceIcon = false
          }
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    loadNewDevicePage(config) {
      newDeviceDervice.queryNewDeviceList(config).then(res => {
        if (res.status === 200) {
          this.newDevicePage = res.data.rows
          this.newDeviceTableConfig.total = res.data.total
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    openNewDeviceDialog() {
      this.newDevicePage = []
      this.newDeviceVisible = true
    },
    confirmNewDevice({id}) {
      this.$hiteConfirm('是否需要将设备入库?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        newDeviceDervice.importNewDeviceToDB(id).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '确认成功',
              type: 'success',
            });
          } else {
            this.$errorTip(res.message)
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    getPersonInfo() {
      const promiseList = [];

      if (this.userInfo.userId != null && this.userInfo.userId != '') {
        const getPersonInfoPromise = personService.getPersonInfo().then(res => {
          if (res.status === 200) {
            this.personForm = res.data ? res.data : {}
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })

        promiseList.push(getPersonInfoPromise);
      }

      const getAccountInfoPromise = accountService.getAccountInfo().then(res => {
        if (res.status === 200) {
          this.accountForm = res.data ? res.data : {}
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })

      promiseList.push(getAccountInfoPromise);

      const getRolesByAccountIdPromise = accountService.getRolesByAccountId(this.userInfo.id).then(res => {
        if (res.status === 200) {
          if (res.data == null)
            return false
          this.roles = []
          for (let i = 0; i < res.data.length; i++) {
            this.roles.push(res.data[i])
          }
        } else {
          this.$errorTip(res.message)
        }
      })

      promiseList.push(getRolesByAccountIdPromise);

      return Promise.allSettled(promiseList);
    },
    toggleSideBar() {
      this.$store.dispatch('app/toggleSideBar')
    },
    async logout() {
      console.log('Userbar logout');
      await this.$store.dispatch('user/userLogout')
      window.localStorage.removeItem("currentTopoNode");
      this.$toPage(`/login`)
    },
    popLogout() {
      this.$hiteConfirm('确认注销吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.logout()
      })
    },
    resetPasswordDialog() {
      this.form = {
        old: '',
        password: '',
        confirmPwd: ''
      }
      this.dialogResetPasswordVisible = false
    },
    confirmPassword() {
      this.$refs.passform.validate(async (valid) => {
        if (valid) {
          this.form.oldWrongPwd = null;
          userService.editPassword(this.form).then(async (res) => {
            if (res.status === 200) {
              this.$message({
                message: '更改密码成功',
                type: 'success'
              });
              this.dialogResetPasswordVisible = false
              await this.$store.dispatch('user/userLogout')
              this.$toPage(`/login?redirect=${this.$route.fullPath}`)
            } else if (res.status === 2000) {
              this.form.oldWrongPwd = this.form.old;
              this.$refs.passform.validate(()=>{});
              return false;
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    },
    downloadCategory() {
      aboutService.licenseDownload()
    },
    uploadFile() {
      this.$refs.fileInput.click()
    },
    fileChange(e) {
      const file = e.target.files[0]
      this.formData = new FormData()
      this.formData.append('file', file)
      if (file) {
        const mb = file.size / (1024 * 1024)
        if (mb > 5) {
          this.$message({
            message: '文件不能超过5M，请重新上传！',
            type: 'warning'
          });
          return
        }
        const pos = this.$refs.fileInput.value.lastIndexOf("\\")
        this.confirmForm.fileName = this.$refs.fileInput.value.substring(pos + 1)
      } else {
        this.confirmForm.fileName = ''
      }
    },
    closeLicense() {
      this.dialogLicenseVisible = false
      this.confirmForm.fileName = ""
      this.formData = null
    },
    confirmLicense() {
      if (this.formData != null) {
        aboutService.licenseUpload(this.formData).then(res => {
          if (res.status == 200) {
            this.dialogLicenseVisible = false
            this.confirmForm.fileName = ""
            this.formData = null
            location.reload()
          } else {
            this.dialogLicenseVisible = true
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })

      } else {
        this.$message({
          message: '请上传License证书！',
          type: 'warning'
        });
      }
    },
    handleBeforeClose() {
      this.closeHelpCenterDialog();
      this.clearKeywordInUserbar();
    },
    handleCardSelect(info) {
      const {_data} = info.data;
      const {categoryId, id} = _data;

      this.handleBeforeClose();
      this.$toPage({
        name: 'kbSearchDetail',
        params: {
          categoryId,
          id,
        }
      });
    },
    dialogUserInfoCfm() {
      this.$refs.accountForm.validate((valid) => {
        if (!valid) return;

        this.dialogUserInfoCfmLoading = true;

        const { id, email, mobile } = this.accountForm;

        accountService.updateAccountInfo({ id, email, mobile }).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '保存成功',
              type: 'success'
            });

            this.closeUserInfoDialog();
          } else {
            this.$errorTip(res.message)
          }
        }).finally(() => {
          this.dialogUserInfoCfmLoading = false;
        })
      });
    },
  }
}
</script>

<style lang="scss" scoped>
.userbar-container {
  position: absolute;
  right: 2px;
  top: 6px;
  width: 162px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--head-menu-bg);

  .search-wrapper {
    height: 32px;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    user-select: none;
    margin-bottom: 0;

    .iconfont {
      margin-top: 4px;
      font-size: 20px;
      color: #FFFFFF;
    }
  }

  .userbar-right {
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .avatar-wraper {
    padding: 0 2px;

    .avater-img {
      width: 36px;
      height: 36px;
      border-radius: 18px;
      overflow: hidden;
      cursor: pointer;
    }
  }
}

.el-popper.user-setting {
  background: var(--user-setting-bg);
  border-radius: 4px 4px 4px 4px;
  border: 1px solid var(--user-setting-border);
  padding: 6px 0px 3px;

  .el-dropdown-menu__item {
    height: 32px;
    font-size: 14px;
    font-weight: 400;
    color: #39ADFF;
    line-height: 32px;
    padding: 0 24px;

    &:not(.is-disabled):hover, &:focus {
      background-color: var(--user-setting-item-hover-bg);
      // color: #46a6ff;
    }
  }

  ::v-deep .popper__arrow {
    border-bottom-color: var(--user-setting-border);
    border-top-color: var(--user-setting-border);

    &::after {
      border-bottom-color: var(--user-setting-bg);
      border-top-color: var(--user-setting-bg);
    }
  }
}

.tip {
  margin-left: -8px;
  margin-right: -8px;

  .tip-icon {
    height: 48px;
    line-height: 48px;
    padding: 0 16px;
    background: rgba(20, 123, 244, 0.3);
    border-radius: 2px 2px 2px 2px;

    .tip-content {
      margin-left: 8px;
      font-size: 14px;
      font-weight: 400;
      color: #39ADFF;
    }
  }
}

.tip-avatar {

  position: relative;
  width: 80px;
  height: 80px;
  margin-top: 24px;
  margin-left: auto;
  margin-right: auto;

  .user-avatar {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    overflow: hidden;
  }

  .user-sub-avatar {
    width: 24px;
    height: 24px;
    border-radius: 12px;
    overflow: hidden;
    position: absolute;
    right: -2px;
    bottom: 5px;
  }
}

.passwd-content-form {
  margin-top: 16px;
  padding-left: 20px;
  padding-right: 20px;
}

.user-content-form {
  margin-top: 16px;
  padding-left: 24px;
  padding-right: 24px;
  .person-form-item {
    padding-right: 0 !important;
    .rolesName {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      border: 1px solid var(--basic-border-color);
      height: 32px;
      line-height: 30px;
      color: var(--input__inner-disabled-color);
      background: var(--input__inner-disabled-bg);
      border-color: var(--input__inner-disabled-border);
      border-radius: 4px;
      padding: 0 12px;
      cursor: default;
    }
  }
}

.certificate-steps {
  margin: 4px auto 30px;
  width: 210px;

  .step-item {
    display: flex;
    align-items: stretch;

    .step-item-line {
      position: relative;
      width: 24px;
      margin-right: 21px;

      .step-item-line-ball {
        width: 24px;
        height: 24px;
        line-height: 24px;
        border-radius: 50%;
        background: #39ADFF;
        font-size: 14px;
        font-weight: 400;
        color: #FFFFFF;
        text-align: center;
        opacity: 1;
        position: absolute;
        top: 0px;
        left: 0;
        z-index: 1;
      }

      &::after {
        position: absolute;
        content: '';
        width: 2px;
        background: #D9D9D9;
        top: 0;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        z-index: 0;
      }
    }

    .step-item-text {
      height: 24px;
      font-size: 14px;
      font-weight: 400;
      color: var(--basic-font-color);
      line-height: 24px;
    }

    &:not(:last-child) {
      .step-item-text {
        margin-bottom: 25px;
      }
    }

    .file-list {
      height: 32px;
      line-height: 32px;
      margin-right: 5px;
      opacity: 0;
      animation: fadeInAnimation ease .3s;
      animation-iteration-count: 1;
      animation-fill-mode: forwards;

      .file-success, .file-remove {
        font-size: 12px;
      }

      .file-success {
        display: inline-block;
        color: #52BC47;
      }
    }

    @keyframes fadeInAnimation {
      0% {
        opacity: 0;
      }
      100% {
        opacity: 1;
      }
    }
  }
}
</style>

<style lang="scss">
div.helper-center-dialog__userbar {
  .el-dialog {
    border-radius: 8px;
  }

  .el-dialog__header {
    height: 37px;
    display: flex;
    align-items: center;

    .el-dialog__title {
      line-height: 36px;
      font-weight: 600;
      font-size: 14px;
    }

    .el-dialog__headerbtn {
      top: 19px;
      right: 23px;

      .el-icon {
        font-size: 20px;
      }
    }
  }

  .el-dialog__body {
    border-radius: 0 0 8px 8px;
    background: var(--help-center-dialog-body-bg);
  }
}
.userbar-userInfo-dialog {
  .dialog-wrapper {
    overflow: hidden;
    padding-bottom: 24px;
  }
}
</style>
