<template>
  <!-- <div class="userbar"> -->
  <div class="userbar-container">
    <hite-badge class="userbar-badge">
      <div class="msg-wrapper">
        <svg-icon icon-class="hite-msg"></svg-icon>
      </div>
    </hite-badge>
    <div class="userbar-right">
      <div class="avatar-wraper" @click="openUserInfoDialog">
        <div class="avater-img">
          <img :src="'ops/api/v1/icon/download/' + personForm.avatar" v-if="personForm.avatar" style="height: 100%; width: 100%;" />
          <img referrerpolicy="no-referrer" src="@/icons/img/avatar.png" v-else style="width: 100%; height: 100%;" />
        </div>
      </div>
      <el-dropdown>
        <span class="el-dropdown-link" style="padding: 7px; cursor: pointer;">
          <i class="el-icon-caret-bottom" style="color: #E3E4EA;"></i>
        </span>
        <el-dropdown-menu slot="dropdown" class="login-logout">
          <el-dropdown-item @click.native="openUserInfoDialog">{{userInfo.name}}</el-dropdown-item>
          <el-dropdown-item @click.native="dialogResetPasswordVisible=true">更改密码</el-dropdown-item>
          <el-dropdown-item @click.native="dialogUserPreferVisible=true">个人偏好</el-dropdown-item>
          <!-- <el-dropdown-item @click.native="showThemeChange = true">主题切换</el-dropdown-item> -->
          <el-dropdown-item @click.native="popLogout">退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
    <hite-dialog title="个人信息" :visible.sync="dialogUserInfoVisible" :width="userInfo.userId != null && userInfo.userId != ''? '1000px': '500px'" height="336px" append-to-body destroy-on-close>
      <div class="dialog-wrapper">
        <div class="tip-avatar">
          <div class="user-avatar">
            <img :src="'ops/api/v1/icon/download/' + personForm.avatar" v-if="personForm.avatar" style="height: 100%; width: 100%;" />
            <img referrerpolicy="no-referrer" src="@/icons/img/avatar.png" v-else style="width: 100%; height: 100%;" />
          </div>
          <div class="user-sub-avatar">
            <svg-icon icon-class="female-logo" style="width: 100%; height: 100%;" v-if="personForm.gender && personForm.gender === '2'" />
            <svg-icon icon-class="male-logo" style="width: 100%; height: 100%;" v-else />
          </div>
        </div>
        <hite-form :model="personForm" label-position="right" label-width="98px" ref="personForm" class="user-content-form">
          <hite-row>
            <hite-col :span="12" v-if="userInfo.userId != null && userInfo.userId != ''">
              <hite-form-item label="姓名">
                <hite-input
                  v-model="personForm.name"
                  readonly="readonly"
                >
                </hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="userInfo.userId != null && userInfo.userId != ''? 12: 24">
              <hite-form-item label="账户">
                <hite-input
                  v-model="accountForm.name"
                  readonly="readonly"
                />
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="12" v-if="userInfo.userId != null && userInfo.userId != ''">
              <hite-form-item label="部门">
                <hite-org-input v-model="personForm.departmentId" readonly></hite-org-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="userInfo.userId != null && userInfo.userId != ''? 12: 24">
              <hite-form-item label="手机号">
                <hite-input
                  v-model="accountForm.mobile"
                  maxlength="11"
                  name="mobile"
                  type="text"
                  readonly="readonly"
                />
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="12" v-if="userInfo.userId != null && userInfo.userId != ''">
              <hite-form-item label="通讯地址">
                <hite-input
                v-model="personForm.address"
                readonly="readonly"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="userInfo.userId != null && userInfo.userId != ''? 12: 24">
              <hite-form-item label="邮箱">
                <hite-input
                v-model="accountForm.email"
                readonly="readonly"
                />
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="12" v-if="userInfo.userId != null && userInfo.userId != ''">
              <hite-form-item label="户籍地址">
                <hite-input
                v-model="personForm.residence"
                readonly="readonly"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="userInfo.userId != null && userInfo.userId != ''? 12: 24">
              <hite-form-item label="微信">
                <span style="font-size: 14px;font-weight: 400;color: rgba(255, 255, 255, 0.6);">{{ accountForm.wechat?'已绑定': '未绑定' }}</span>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="12" v-if="userInfo.userId != null && userInfo.userId != ''">
              <hite-form-item label="身份证号">
                <hite-input
                v-model="personForm.idCard"
                readonly="readonly"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="userInfo.userId != null && userInfo.userId != ''? 12: 24">
              <hite-form-item label="钉钉">
                <span style="font-size: 14px;font-weight: 400;color: rgba(255, 255, 255, 0.6);">{{ accountForm.ding?'已绑定': '未绑定' }}</span>
              </hite-form-item>
            </hite-col>

          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="primary" @click="dialogUserInfoVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="更改密码" :visible.sync="dialogResetPasswordVisible" width="560px" height="336px" append-to-body destroy-on-close @close="resetPasswordDialog">
      <div class="dialog-wrapper dialog-form">
        <div class="tip">
          <div class="tip-icon">
            <img src="@/icons/img/tips.png" style="width: 16px;height: 16px;vertical-align: middle;" />
            <span class="tip-content">格式要求：字母(区分大小写)+数字+特殊字符组合的6-20位密码</span>
          </div>
        </div>
        <hite-form :model="form" :rules="rules" label-position="left" label-width="80px" ref="passform" class="passwd-content-form">
            <hite-row>
              <hite-form-item label="原始密码" prop="old">
                <hite-input v-model="form.old" :type="showPwd? 'text': 'password'" placeholder="请输入">
                  <svg-icon
                    :icon-class="showPwd? 'eye-see': 'eye-hidden'"
                    slot="suffix"
                    style="width: 16px; height: 16px"
                    :class-name="showPwd? 'eye-see': 'eye-hidden'"
                    @click="showPwd = !showPwd"
                  />
                </hite-input>
              </hite-form-item>
            </hite-row>
            <hite-row>
              <hite-form-item label="更改密码" prop="password">
                <hite-input v-model="form.password" :type="showUpdatePwd? 'text': 'password'" placeholder="请输入">
                  <svg-icon
                    :icon-class="showUpdatePwd? 'eye-see': 'eye-hidden'"
                    slot="suffix"
                    style="width: 16px; height: 16px"
                    :class-name="showUpdatePwd? 'eye-see': 'eye-hidden'"
                    @click="showUpdatePwd = !showUpdatePwd"
                  />
                </hite-input>
              </hite-form-item>
            </hite-row>
            <hite-row>
              <hite-form-item label="重复密码" prop="confirmPwd">
                <hite-input v-model="form.confirmPwd" :type="showConfirmPwd? 'text': 'password'" placeholder="请输入">
                  <svg-icon
                    :icon-class="showConfirmPwd? 'eye-see': 'eye-hidden'"
                    slot="suffix"
                    style="width: 16px; height: 16px"
                    :class-name="showConfirmPwd? 'eye-see': 'eye-hidden'"
                    @click="showConfirmPwd = !showConfirmPwd"
                  />
                </hite-input>
              </hite-form-item>
            </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="resetPasswordDialog">取消</hite-button>
        <hite-button type="primary" @click="confirmPassword">确定</hite-button>
      </div>
    </hite-dialog>
    <!-- <theme-change
      :visible="showThemeChange"
      @update:visible="newVal => showThemeChange = newVal"
      @confirm="newVal => showThemeChange = newVal"
      @close="newVal => showThemeChange = newVal"
    /> -->
    <user-prefer
      :visible="dialogUserPreferVisible"
      @update:visible="newVal => dialogUserPreferVisible = newVal"
      @confirm="newVal => dialogUserPreferVisible = newVal"
      @close="newVal => dialogUserPreferVisible = newVal"
    />
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import Breadcrumb from '@/components/element-admin/Breadcrumb';
import Hamburger from '@/components/element-admin/Hamburger';
// import ThemeChange from './ThemeChange';
import UserPrefer from './UserPrefer.vue';
import personService from "@/api/systemSetting/person/personService.js";
import accountService from "@/api/systemSetting/account/accountService";
import userService from "@/api/userService.js";

export default {
  components: {
    Breadcrumb,
    Hamburger,
    // ThemeChange,
    UserPrefer
  },
  data() {
    const checkConfirmPwd = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入重复密码'));
      } else if(value !== this.form.password) {
        callback(new Error('重复密码与更改密码不一致！'));
      } else {
        callback();
      }
    }
    return {
      name: '',
      form: {
        old: '',
        password: '',
        confirmPwd: ''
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

      },
      rules: {
        old: [
          { required: true, message: '请输入原始密码', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入更改密码', trigger: 'blur' }
        ],
        confirmPwd: [
          { required: true, trigger: 'blur', validator: checkConfirmPwd }
        ],
      },
      dialogResetPasswordVisible: false,
      dialogUserInfoVisible: false,
      dialogUserPreferVisible: false,
      showPwd: false,
      showUpdatePwd: false,
      showConfirmPwd: false,
      // showThemeChange: false,
    }
  },
  computed: {
    ...mapGetters([
      'sidebar',
      'avatar',
      'device'
    ])
  },
  created() {
    this.userInfo = this.$store.getters.userInfo
    this.getPersonInfo()
  },
  mounted() {
  },
  methods: {
    openUserInfoDialog() {
      this.dialogUserInfoVisible = true
    },
    getPersonInfo() {
      if(this.userInfo.userId != null && this.userInfo.userId != '') {
        personService.getPersonInfo().then(res => {
          if(res.status === 200) {
            this.personForm = res.data? res.data: {}
          } else {
            this.$message.error(res.message);
          }
        })
      }
      accountService.getAccountInfo().then(res => {
        if (res.status === 200) {
          this.accountForm = res.data ? res.data : {}
        } else {
          this.$message.error(res.message);
        }
      })
    },
    toggleSideBar() {
      this.$store.dispatch('app/toggleSideBar')
    },
    async logout() {
      await this.$store.dispatch('user/userLogout')
      this.$router.push(`/login?redirect=${this.$route.fullPath}`)
    },
    popLogout() {
      this.$confirm('确认退出登录吗?', '提示', {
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
          userService.editPassword(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '重置密码成功',
                type: 'success'
              });
              this.dialogResetPasswordVisible = false
              this.logout()
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          return false;
        }
      });
    }
  }
}
</script>

<style lang="scss" scoped>
.userbar-container {
  position:fixed;
  right: 20px;
  top: 10px;
  width: 136px;
  display: flex;
  justify-content:space-between;
  align-items: center;
  .userbar-badge {
   .msg-wrapper {
    width: 32px;
    height: 32px;
    line-height: 32px;
    text-align: center;
    background: rgba(199,208,229,0.1);
    border-radius: 4px 4px 4px 4px;
   }
   ::v-deep .el-badge__content.is-fixed {
    top: 6px;
   }
  }
  .userbar-right {
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .avatar-wraper {
    padding: 0 5px;
    .avater-img {
      width: 40px;
      height: 40px;
      border-radius: 20px;
      overflow: hidden;
      cursor: pointer;
    }
  }
  .userbar {
    float: right;
    width: 200px;
    height: 60px;
    overflow: hidden;
    position: relative;
    box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
    background-color: rgb(48, 65, 86);

    .hamburger-container {
      line-height: 46px;
      height: 100%;
      float: left;
      cursor: pointer;
      transition: background .3s;
      -webkit-tap-highlight-color: transparent;

      &:hover {
        background: rgba(0, 0, 0, .025)
      }
    }

    .breadcrumb-container {
      float: left;
    }

    .errLog-container {
      display: inline-block;
      vertical-align: top;
    }

    .right-menu {
      float: right;
      height: 100%;
      line-height: 50px;

      &:focus {
        outline: none;
      }

      .right-menu-item {
        display: inline-block;
        padding: 0 8px;
        height: 100%;
        font-size: 18px;
        color: #5a5e66;
        vertical-align: text-bottom;

        &.hover-effect {
          cursor: pointer;
          transition: background .3s;

          &:hover {
            background: rgba(0, 0, 0, .025)
          }
        }
      }

    }
  }
}
.login-logout {
  background: #474D5C;
  border-radius: 4px 4px 4px 4px;
  border: 1px solid #3D4355;
  padding: 6px 0px 3px;
  .el-dropdown-menu__item {
    height: 32px;
    font-size: 14px;
    font-weight: 400;
    color: #39ADFF;
    line-height: 32px;
    padding: 0 24px;
    &:not(.is-disabled):hover, &:focus {
      background-color: #3A3F4F;
      // color: #46a6ff;
    }
  }
  ::v-deep .popper__arrow {
    border-bottom-color: #495778;
    border-top-color: #495778;
    &::after {
      border-bottom-color: #3D4355;
      border-top-color: #3D4355;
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
    background: rgba(20,123,244,0.3);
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
  width: 120px;
  height: 120px;
  margin-left: auto;
  margin-right: auto;
  .user-avatar {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    overflow: hidden;
  }
  .user-sub-avatar {
    width: 36px;
    height: 36px;
    border-radius: 18px;
    overflow: hidden;
    position: absolute;
    right: 0;
    bottom: 0;
  }
}
.passwd-content-form {
  margin-top: 16px;
  padding-left: 20px;
  padding-right: 20px;
}
.user-content-form {
  margin-top: 24px;
  padding-right: 34px;
}
</style>
