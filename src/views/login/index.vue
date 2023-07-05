<template>
  <div class="login-container">
    <div class="login-logo">
      <svg-icon
        icon-class="logo"
        style="width: 156; height: 32; vertical-align: middle;"
        class-name="logo"
      />
    </div>
    <div class="login-block">
      <p class="login-title">
        iWorx-NMS工业网管软件
      </p>
      <hite-form ref="loginForm" :model="loginForm" :rules="loginRules" class="login-form" autocomplete="on" label-position="left">
        <hite-form-item prop="name" style="margin-bottom: 32px; position: relative;">
          <hite-input
            ref="name"
            v-model="loginForm.name"
            placeholder="账户"
            name="name"
            type="text"
            tabindex="1"
            autocomplete="on">
            <svg-icon slot="prefix" icon-class="user" />
          </hite-input>
          <div class="login-err" v-if="loginMsg && loginMsg.code === 3000"><span>{{ loginMsg.msg }}</span></div>
        </hite-form-item>
        <hite-tooltip v-model="capsTooltip" content="Caps lock is On" placement="right" manual>
          <hite-form-item prop="password" style="margin-bottom: 24px; position: relative;">
            <hite-input
              :key="passwordType"
              ref="password"
              v-model="loginForm.password"
              type="text"
              :class="[{ pshide: passwordType === 'password' }, 'password']"
              placeholder="密码"
              name="password"
              tabindex="2"
              autocomplete="off"
              @keyup.native="checkCapslock"
              @blur="capsTooltip = false"
              @keyup.enter.native="handleLogin">
              <svg-icon slot="prefix" icon-class="password" />
              <span slot="suffix" class="show-pwd" @click="showPwd">
                <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'" />
              </span>
            </hite-input>
            <div class="login-err" v-if="loginMsg && loginMsg.code === 3001"><span>{{ loginMsg.msg }}</span></div>
          </hite-form-item>
        </hite-tooltip>
        <hite-row>
          <hite-col :span="12">
            <hite-checkbox v-model="remember"></hite-checkbox>
            <span style="height: 22px;font-size: 14px;font-weight: 400;color: #565656;line-height: 22px;">记住密码</span>
          </hite-col>
          <hite-col :span="12" style="text-align: right;">
            <el-link type="primary" style="height: 22px; font-size: 14px; font-weight: 400; line-height: 22px;">忘记密码?</el-link>
          </hite-col>
        </hite-row>
  
        <hite-button :loading="loading" type="primary" class="login-btn" @click.native.prevent="handleLogin">登 录</hite-button>
      </hite-form>
      <p class="version">版本号：{{ version }}</p>
    </div>
    <div class="copy-right">
      <p>Copyright © 2023-2033 上海海得控制系统股份有限公司 All Rights Reserved.</p>
    </div>
    <hite-dialog
      :visible.sync="lockAccountVisible"
      width="30%"
      :close-on-click-modal="false"
      @close="lockAccountVisible = false"
      :close-on-press-escape="false"
      destroy-on-close
      custom-class="account-lock-dialog"
    >
      <div slot="title" class="dialog-title">
        <svg-icon
          icon-class="blue-warn"
          style="width: 24; height: 24; vertical-align: middle;"
          class-name="blue-warn"
        />
        <span style="margin-left: 8px;">账户锁定</span>
      </div>
      <p class="text">{{ loginMsg && loginMsg.msg }}</p>
      <div slot="footer" class="dialog-footer">
        <hite-button type="primary" @click="lockAccountVisible = false">确认</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import SocialSign from './components/SocialSignin'
import category from "@/api/category.js";
import Cookies from 'js-cookie'
import userService from "@/api/userService";
import accountService from "@/api/systemSetting/account/accountService";
import crypt from '@/utils/crypt.js'
import cacheService from "@/api/cacheService.js";

export default {
  name: 'Login',
  components: { SocialSign },
  data() {
    return {
      loginForm: {
        name: '',
        password: ''
      },
      loginRules: {
        name: [{ required: true, trigger: 'blur', message: '请输入账户' }],
        password: [{ required: true, trigger: 'blur', message: '请输入密码' }]
      },
      passwordType: 'password',
      capsTooltip: false,
      loading: false,
      remember: false,
      redirect: undefined,
      otherQuery: {},
      version: PRO_VERSION,
      loginMsg: null,
      lockAccountVisible: false
    }
  },
  watch: {
    $route: {
      handler: function(route) {
        const query = route.query
        if (query) {
          this.redirect = query.redirect
          this.otherQuery = this.getOtherQuery(query)
        }
      },
      immediate: true
    }
  },
  created() {
    this.remember = Cookies.get('remember') === 'true'? true: false
    if(this.remember) {
      this.loginForm.name = Cookies.get('userName')
      this.loginForm.password = crypt.decrypt(Cookies.get('password'))
    } else {
      Cookies.remove('userName')
      Cookies.remove('password')
    }
  },
  mounted() {
    if (this.loginForm.name === '') {
      this.$refs.name.focus()
    } else if (this.loginForm.password === '') {
      this.$refs.password.focus()
    }
  },
  destroyed() {
    // window.removeEventListener('storage', this.afterQRScan)
  },
  methods: {
    checkCapslock(e) {
      const { key } = e
      this.capsTooltip = key && key.length === 1 && (key >= 'A' && key <= 'Z')
    },
    showPwd() {
      if (this.passwordType === 'password') {
        this.passwordType = ''
      } else {
        this.passwordType = 'password'
      }
      this.$nextTick(() => {
        this.$refs.password.focus()
      })
    },
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true
          this.$store.dispatch('user/userLogin', this.loginForm)
            .then(async () => {
              this.loginMsg = null
              const p1 = category.init()
              const initCache = cacheService.initCache();
              const p4 = this.$store.dispatch('user/getUserInfo')
              const p5 = accountService.cacheAccountMap()
              await Promise.all([p1,initCache, p4, p5])
              setInterval(() => {
                userService.ping()
              }, 600000)
              this.$store.dispatch('tagsView/delAllViews', null, { root: true })
              this.$router.push({ path: this.redirect || '/', query: this.otherQuery })
              this.loading = false
              Cookies.set('remember', this.remember)
              if(this.remember) {
                Cookies.set('userName', this.loginForm.name)
                Cookies.set('password', crypt.encrypt(this.loginForm.password))
              } else {
                Cookies.remove('userName')
                Cookies.remove('password')
              }
            })
            .catch((errObj) => {
              console.log('handleLogin err:', errObj.msg);
              this.loading = false
              if(errObj.code === 3000) {
                this.loginMsg = errObj
              } else if(errObj.code === 3001) {
                this.loginMsg = errObj
              } else if(errObj.code === 3002 || errObj.code === 3003) {
                this.loginMsg = errObj
                this.lockAccountVisible = true
              } else {
                this.loginMsg = null
                this.$message.error(errObj.msg);
              }
            })
        } else {
          console.log('error submit!!')
          return false
        }
      })
    },
    getOtherQuery(query) {
      return Object.keys(query).reduce((acc, cur) => {
        if (cur !== 'redirect') {
          acc[cur] = query[cur]
        }
        return acc
      }, {})
    }
  }
}
</script>

<style lang="scss" scoped>

.login-container {
  height: 100vh;
  min-height: 100px;
  width: 100%;
  background: url(../../icons/img/bg.png) no-repeat;
  // background-size: cover;
  background-size: 100% 100%;
  position: relative;
  .login-logo {
    position: absolute;
    top: 37px;
    left: 40px;
  }
  .copy-right {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: 24px;
    > p {
      height: 22px;
      font-size: 14px;
      font-weight: 400;
      color: #FFFFFF;
      line-height: 22px;
    }
  }
  .login-block{
    height: 60%;
    min-height: 480px;
    max-height: 600px;
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    right: 226px;
    width: 500px;
    background: #FBFDFF;
    border-radius: 8px 8px 8px 8px;
    padding: 140px 50px 16px 50px;
    .login-title {
      font-size: 32px;
      font-weight: 600;
      color: #211F1F;
      height: 44px;
      width: 100%;
      line-height: 44px;
      text-align: center;
      position: absolute;
      margin: 0;
      left: 50%;
      transform: translateX(-50%);
      top: 96px;
    }
    .login-form {
      position: absolute;
      top: 140px;
      bottom: 38px;
      left: 50px;
      right: 50px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      ::v-deep {
        .el-input {
          .el-input__inner {
            border-radius: 0;
            background: #FFFFFF;
            border: 1px solid #AAAEB9;
            height: 40px;
            line-height: 38px;
            color: #211F1F;
            font-size: 14px;
            padding-left: 32px;
            &::placeholder {
              color: #565656;
            }
            &::-webkit-input-placeholder {
              color: #565656;
            }
            &::-moz-placeholder {
              color: #565656;
            }
            &::-ms-input-placeholder {
              color: #565656;
            }
          }
          .el-input__prefix, .el-input__suffix {
            line-height: 40px;
            .svg-icon {
              width: 14px;
              height: 14px;
            }
          }
          .el-input__prefix {
            left: 12px;
          }
          .el-input__suffix {
            right: 8px;
          }
        }
        .login-btn {
          height: 40px;
          width: 100%;
          margin-top: 40px;
          background: #147BF4;
          color: #FFFFFF;
          font-size: 16px;
        }
        .password {
          &.pshide {
            .el-input__inner {
              font-family: text-security-disc;
              -webkit-text-security:disc;
              -ms-text-security:disc;
              -moz-text-security:disc;
              -o-text-security:disc;
              &::placeholder {
                font-family: Microsoft YaHei;
              }
              &::-webkit-input-placeholder {
                font-family: Microsoft YaHei;
              }
              &::-moz-placeholder {
                font-family: Microsoft YaHei;
              }
              &::-ms-input-placeholder {
                font-family: Microsoft YaHei;
              }

            }
          }
        }   
      }
      .login-err {
        position: absolute;
        left: 0;
        bottom: -20px;
        height: 18px;
        font-size: 12px;
        font-weight: 400;
        color: #FF3131;
        line-height: 18px;
      }
    }
    .version {
      height: 22px;
      font-size: 14px;
      font-weight: 400;
      color: #565656;
      line-height: 22px;
      text-align: center;
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: 16px;
      margin: 0;
    }
  }
  ::v-deep {
    .account-lock-dialog {
      .el-dialog__header {
        background: #FFFFFF;
        border: 0 none;
        height: 52px;
        line-height: 24px;
        padding-top: 28px;
        .el-dialog__headerbtn {
          top: 28px;
          transform: translateY(0);
          .el-icon {
            color: #666666;
          }
        }
        .dialog-title {
          display: flex;
          justify-content: flex-start;
          align-items: center;
        }
      }
      .el-dialog__body {
        background: #FFFFFF;
        padding: 16px 24px 16px;
        .text {
          font-size: 14px;
          font-weight: 400;
          color: rgba(0,0,0,0.6);
          padding-left: 32px;
          margin: 0;
        }
      }
      .el-dialog__footer {
        background: #FFFFFF;
        border: 0 none;
      }
    }
  }
}
</style>
