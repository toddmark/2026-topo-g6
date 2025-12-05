<template>
  <!-- <div class="userbar"> -->
  <div class="userbar-container">
    <div class="alarm-audio-switch-cont">
      <alarm-audio-switch></alarm-audio-switch>
    </div>
    <el-tooltip content="知识查询" effect="dark" placement="bottom">
      <div
        v-if="$$hiteConfig.global.config.helpCenter"
        v-permission="['knowledge:content:view']"
        class="search-wrapper"
        @click="searchKb"
      >
        <i class="iconfont">&#xe683;</i>
      </div></el-tooltip
    >
    <new-device v-if="$ifLikeAdministrator()"></new-device>
    <alarm-statistic
      v-if="
        $$hiteConfig.alarm.config.userbarAlarm &&
        $hasPermission('monitor:alarm:view')
      "
    ></alarm-statistic>
    <user-message
      v-show="$$hiteConfig.global.config.userMessage && !$isIpRangeRole()"
      v-permission="['home:message:view']"
    >

    </user-message>
    <div class="userbar-right">
      <div class="avatar-wraper" @click="openUserInfoDialog">
        <div class="avater-img">
          <hite-img :code="personForm.avatar" v-if="personForm.avatar" style="height: 100%; width: 100%;"/>
          <img referrerpolicy="no-referrer" src="@/icons/img/avatar-man.png" v-else style="width: 100%; height: 100%;"/>
        </div>
      </div>
      <el-dropdown class="user-setting-dropdown">
        <span class="el-dropdown-link" style="padding: 4px; cursor: pointer;">
          <i class="el-icon-caret-bottom" style="color: #E3E4EA;"></i>
        </span>
        <el-dropdown-menu slot="dropdown" class="user-setting">
          <el-dropdown-item @click.native="openUserInfoDialog">{{ userInfo.name }}</el-dropdown-item>
          <el-dropdown-item @click.native="openUpdatePwdDialog">修改密码</el-dropdown-item>
          <el-dropdown-item @click.native="dialogUserPreferVisible=true">个人偏好</el-dropdown-item>
          <el-dropdown-item @click.native="dialogLicenseVisible=true">许可证</el-dropdown-item>
          <!-- <el-dropdown-item @click.native="showThemeChange = true">主题切换</el-dropdown-item> -->
          <el-dropdown-item @click.native="lock">锁屏</el-dropdown-item>
          <el-dropdown-item @click.native="popLogout">注销</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
    <hite-dialog title="个人信息" class="common-dialog userbar-userInfo-dialog" :visible.sync="dialogUserInfoVisible"
                 width="620px" height="336px"
                 @close="dialogUserInfoVisible = false">
      <div class="dialog-wrapper" v-loading="dialogUserInfoLoading">
        <div class="tip-avatar">
          <div class="user-avatar">
            <hite-img :code="personForm.avatar" v-if="personForm.avatar" style="height: 100%; width: 100%;"/>
            <img referrerpolicy="no-referrer" src="@/icons/img/avatar-man.png" v-else style="width: 100%; height: 100%;"/>
          </div>
          <div class="user-sub-avatar">
            <svg-icon icon-class="female-logo" style="width: 100%; height: 100%;"
                      v-if="personForm.gender && personForm.gender === '2'"/>
            <svg-icon icon-class="male-logo" style="width: 100%; height: 100%;" v-else/>
          </div>
        </div>
        <hite-form :model="accountForm" :rules="accountFormRules" label-position="right" label-width="110px" ref="accountForm"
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
          <hite-row>
            <hite-col :span="12">
              <hite-form-item class="person-form-item" label="是否锁屏" prop="ifLock">
                <hite-radio-group v-model="accountForm.ifLock" :options="lockOptions" />
              </hite-form-item>
            </hite-col>
            <hite-col v-if="accountForm.ifLock" :span="12">
              <hite-form-item class="person-form-item" label="锁屏时间(分钟)" prop="lockDuration">
                <hite-input-number
                  v-model="accountForm.lockDuration"
                  :precision="0"
                  :min="1"
                  :max="9999"
                  controls-position="right"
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
    <update-pwd-dialog
      ref="updatePwdDialog"
      :visible="dialogResetPasswordVisible"
      :data="form"
      :cfmBtnLoading="cfmBtnLoading"
      @confirm="confirmPassword"
      @close="closeUpdatePwdDialog"
    />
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
                <span class="file-name" :title="confirmForm.fileName">
                  {{ confirmForm.fileName }}
                </span>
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
    <hite-dialog
      class="helper-center-dialog__userbar"
      title="知识查询"
      :visible="showHelpCenterDialog"
      width="1000px"
      :showClose="true"
      closeOnPressEscape
      :before-close="handleBeforeClose"
    >
      <help-center
        v-if="showHelpCenterDialog"
        :keyword="keywordInUserbar"
        :searchOnFirstTime="searchOnFirstTime"
        @select-card="handleCardSelect"
      />
    </hite-dialog>
  </div>
</template>

<script>
import { mapGetters, mapState, mapActions, mapMutations } from 'vuex'
import Breadcrumb from '@/components/element-admin/Breadcrumb';
import Hamburger from '@/components/element-admin/Hamburger';
import UpdatePwdDialog from "@/app/components/updatePwdDialog/index.vue";
import { getDefaultForm } from "@/app/components/updatePwdDialog/utils/config";
import { toLoginPage } from "@/utils/index";
import { getNumber, getObject } from "@/utils/index";
// import ThemeChange from './ThemeChange';
import UserPrefer from './UserPrefer.vue';
import UserMessage from './UserMessage.vue';
import NewDevice from './NewDevice/index.vue';
import AlarmAudioSwitch from "./AlarmAudioSwitch/index.vue";
import AlarmStatistic from "./AlarmStatistic/index.vue";
import HelpCenter from "@/app/components/HelpCenter/index.vue";
import personService from "@/api/systemSetting/person/personService.js";
import accountService from "@/api/systemSetting/account/accountService";
import userService from "@/api/userService.js";
import aboutService from "@/api/systemSetting/about/aboutService.js";

export default {
  components: {
    UpdatePwdDialog,
    Breadcrumb,
    Hamburger,
    // ThemeChange,
    UserPrefer,
    UserMessage,
    NewDevice,
    HelpCenter,
    AlarmAudioSwitch,
    AlarmStatistic,
  },
  data() {
    return {
      name: '',
      form: getDefaultForm(),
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
        ifLock: false,
        lockDuration: 0,
      },
      roles: [],
      accountFormRules: {
        mobile: [
          { min: 11, message: "手机号格式错误", trigger: "blur" },
          {
            pattern: /^1[3-9][0-9]{9}$/,
            message: "手机号格式错误",
          }
        ],
        email: [
          { type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] },
        ],
        ifLock: [
          { required: true, message: '不能为空', trigger: 'change' },
        ],
        lockDuration: [
          { required: true, message: '不能为空', trigger: 'change' },
        ],
      },
      dialogResetPasswordVisible: false,
      cfmBtnLoading: false,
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
      lockOptions: [
        {
          value: true,
          label: "是",
        },
        {
          value: false,
          label: "否",
        },
      ],
    }
  },
  computed: {
    ...mapState({
      showHelpCenterDialog: state => state.app.showHelpCenterDialog,
      keywordInUserbar: state => state.app.keywordInUserbar,
      searchOnFirstTime: state => state.app.searchOnFirstTime,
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
  },
  methods: {
    ...mapActions({
      openHelpCenterDialog: 'app/openHelpCenterDialog',
      closeHelpCenterDialog: 'app/closeHelpCenterDialog',
      clearKeywordInUserbar: 'app/clearKeywordInUserbar',
      setSearchOnFirstTime: 'app/setSearchOnFirstTime',
      requestLockDuration: 'app/requestLockDuration',
    }),
    ...mapMutations({
      SET_SHOW_LOCK: "app/SET_SHOW_LOCK",
    }),
    searchKb() {
      this.openHelpCenterDialog();
      this.setSearchOnFirstTime(true);
    },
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
        ifLock: false,
        lockDuration: 0,
      };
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
          const data = getObject(res.data);
          const lockDuration = getNumber(data.lockDuration);
          const ifLock = lockDuration >= 1;

          data.ifLock = ifLock;
          data.lockDuration = lockDuration;

          this.accountForm = data;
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
      await this.$store.dispatch('user/userLogout')
      window.localStorage.removeItem("currentTopoNode");
      const loginMode = this.$$hiteConfig.global.config.loginMode
      const loginUrl = this.$$hiteConfig.global.config.loginUrl
      const loginSwitch = sessionStorage.getItem('loginSwitch')
      if(loginMode === 'outer' && (!loginSwitch || loginSwitch != 'inner')) {
        // login入口
        window.location.replace(loginUrl)
      } else {
        // login入口
        toLoginPage();
      }
    },
    lock() {
      this.SET_SHOW_LOCK(true);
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
    openUpdatePwdDialog() {
      this.dialogResetPasswordVisible = true;
    },
    closeUpdatePwdDialog() {
      this.form = getDefaultForm();
      this.cfmBtnLoading = false;
      this.dialogResetPasswordVisible = false;
    },
    async confirmPassword({ form }) {
      this.form.lastWrongOldPwd = null;
      const data = {
        old: form.oldPwd,
        password: form.newPwd,
        confirmPwd: form.confirmedPwd,
      };

      this.cfmBtnLoading = true;

      userService.editPassword(data).then(async (res) => {
        if (res.status === 200) {
          this.$message({
            message: "更改密码成功",
            type: "success",
          });
          this.closeUpdatePwdDialog();
          await this.$store.dispatch("user/userLogout");
          const loginMode =
            this.$store.state.app.config.global.config.loginMode;
          const loginUrl = this.$store.state.app.config.global.config.loginUrl;
          const loginSwitch = sessionStorage.getItem("loginSwitch");
          if (
            loginMode === "outer" &&
            (!loginSwitch || loginSwitch != "inner")
          ) {
            // login入口
            window.location.replace(loginUrl);
          } else {
            // login入口
            toLoginPage();
          }
        } else if (res.status === 2000) {
          this.form.lastWrongOldPwd = data.old;
          this.$errorTip(res.message);
          return false;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      })
      .finally(() => {
        this.cfmBtnLoading = false;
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
      this.setSearchOnFirstTime(false);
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

        let { id, email, mobile, ifLock, lockDuration } = this.accountForm;

        if (!ifLock) {
          lockDuration = 0;
        }

        accountService.updateAccountInfo({ id, email, mobile, lockDuration }).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '保存成功',
              type: 'success'
            });

            this.closeUserInfoDialog();
            // 编辑成功，重新请求lock间隔
            this.requestLockDuration();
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
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--head-menu-bg);
  margin-left: 12px;
  margin-right: 2px;

  .alarm-audio-switch-cont {
    position: relative;
    height: 32px;
    ::v-deep {
      .alarm-audio-switch {
        position: absolute;
        left: -211px;
    }
    }
  }

  .search-wrapper {
    width: 20px;
    height: 32px;
    line-height: 32px;
    margin-right: 26px;
    cursor: pointer;
    user-select: none;
    margin-bottom: 0;

    .iconfont {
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
    .avater-img {
      width: 42px;
      height: 42px;
      border-radius: 21px;
      overflow: hidden;
      cursor: pointer;
    }
  }
  .user-setting-dropdown {
    margin-left: 8px;
    margin-right: 16px;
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
  padding-left: 0;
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
      max-width: 158px;
      display: flex;
      align-items: center;
      height: 32px;
      line-height: 32px;
      margin-right: 5px;
      opacity: 0;
      animation: fadeInAnimation ease .3s;
      animation-iteration-count: 1;
      animation-fill-mode: forwards;

      .file-name {
        margin-left: 4px;
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .file-success, .file-remove {
        font-size: 12px;
      }

      .file-success {
        display: inline-block;
        color: #52BC47;
        margin-left: 4px;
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
    background: var(--el-dialog__body-bg);
    min-height: 142px;
  }
}
.userbar-userInfo-dialog {
  .dialog-wrapper {
    overflow: hidden;
    padding-bottom: 24px;
  }
}
</style>
