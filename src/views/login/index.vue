<template>
  <div class="login-container" ref="loginContainer" v-show="loginPageShowing">
    <div
      class="login-animation-img"
      :style="{
        width: ratio * 770 + 'px',
        height: ratio * 630 + 'px',
        left: ratio * 294 + 'px',
        top: ratio * 200 + 'px',
      }"
    >
      <video autoplay loop muted style="width: 100%; height: 100%">
        <source src="/static/images/login-dynamics.webm" type="video/webm" />
      </video>
    </div>
    <div class="login-logo">
      <img
        v-if="systemLogo"
        :style="
          'width: ' +
          systemLogoWidth +
          'px; height: 45px; vertical-align: middle;'
        "
        :src="'ops/api/v1/icon/download/' + systemLogo"
      />
      <svg-icon
        v-else
        icon-class="logo"
        style="width: 44px; height: 45px; vertical-align: middle"
        class-name="logo"
      />
      <span class="logo-name">{{ systemName }}</span>
    </div>
    <div class="login-block">
      <template v-if="licenseStatusLoaded">
        <template v-if="!showCertificate">
          <p class="login-title">登录</p>
          <el-form
            ref="loginForm"
            :model="loginForm"
            :rules="loginRules"
            class="login-form"
            autocomplete="on"
            label-width="1px"
            label-position="left"
          >
            <el-form-item
              prop="name"
              style="margin-bottom: 32px; position: relative"
              :error="errorMsg.name"
            >
              <hite-input
                ref="name"
                v-model="loginForm.name"
                placeholder="账户"
                name="name"
                type="text"
                tabindex="1"
                autocomplete="on"
              >
                <svg-icon slot="prefix" icon-class="user" />
              </hite-input>
            </el-form-item>
            <hite-tooltip
              v-model="capsTooltip"
              content="Caps lock is On"
              placement="right"
              manual
            >
              <el-form-item
                prop="password"
                style="margin-bottom: 24px; position: relative"
                :error="errorMsg.password"
              >
                <hite-input
                  :key="passwordType"
                  ref="password"
                  v-model="loginForm.password"
                  type="text"
                  :class="[
                    {
                      pshide:
                        passwordType === 'password' &&
                        loginForm.password != null &&
                        loginForm.password !== '',
                    },
                    'password',
                  ]"
                  placeholder="密码"
                  name="password"
                  tabindex="2"
                  autocomplete="off"
                  @keyup.native="checkCapslock"
                  @blur="capsTooltip = false"
                  @keyup.enter.native="handleLogin"
                >
                  <svg-icon slot="prefix" icon-class="password" />
                  <span slot="suffix" class="show-pwd" @click="showPwd">
                    <svg-icon
                      :icon-class="
                        passwordType === 'password' ? 'eye' : 'eye-open'
                      "
                    />
                  </span>
                </hite-input>
              </el-form-item>
            </hite-tooltip>
            <hite-row>
              <hite-col :span="12">
                <hite-checkbox v-model="remember">
                  <span
                    style="
                      height: 22px;
                      font-size: 14px;
                      font-weight: 400;
                      color: #262626;
                      line-height: 22px;
                    "
                    >记住密码</span
                  >
                </hite-checkbox>
              </hite-col>
              <hite-col :span="12" style="text-align: right">
                <!-- <el-link type="primary" style="height: 22px; font-size: 14px; font-weight: 400; color: #147BF4; line-height: 22px;">忘记密码?</el-link> -->
              </hite-col>
            </hite-row>

            <hite-button
              :loading="loading"
              type="primary"
              class="login-btn"
              @click.native.prevent="handleLogin"
              >登录</hite-button
            >
          </el-form>
        </template>
        <template v-else>
          <p class="certificate-title">License许可证书</p>
          <div class="certificate-body">
            <p class="certificate-tip">
              {{
                loginMsg && loginMsg.code === 5000
                  ? "首次登录请注册License许可证书"
                  : loginMsg && loginMsg.code === 5001
                  ? "您的License许可证书无效请更新"
                  : loginMsg && loginMsg.code === 5002
                  ? "您的License许可证书已过期请更新"
                  : "请注册License许可证书"
              }}
            </p>
            <div class="certificate-steps">
              <div class="step-item">
                <div class="step-item-line">
                  <div class="step-item-line-ball">1</div>
                </div>
                <div class="step-item-text">
                  <a
                    style="color: #46a0fc; line-height: 24px"
                    @click="downloadCategory"
                    >点击</a
                  ><span style="line-height: 24px">下载产品标识</span>
                </div>
              </div>
              <div class="step-item">
                <div class="step-item-line">
                  <div class="step-item-line-ball">2</div>
                </div>
                <div class="step-item-text">
                  <a
                    style="color: #46a0fc; line-height: 24px"
                    @click="uploadFile"
                    >点击</a
                  ><span style="line-height: 24px">上传License证书</span>
                  <form ref="fileform" style="display: none">
                    <input
                      type="file"
                      ref="fileInput"
                      accept=".lic"
                      @change="fileChange"
                    />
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
          <hite-button
            :loading="cfmBtnLoading"
            class="login-btn"
            @click.native.prevent="confirmCertificate"
            >确定</hite-button
          >
        </template>
      </template>
    </div>
    <div class="copy-right">
      <p>{{ systemAuthorization }}</p>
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
          style="width: 24; height: 24; vertical-align: middle"
          class-name="blue-warn"
        />
        <span style="margin-left: 8px">账户锁定</span>
      </div>
      <p class="text">{{ loginMsg && loginMsg.msg }}</p>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="lockAccountVisible = false">确认</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import { mapState } from "vuex";
import SocialSign from "./components/SocialSignin";
import category from "@/api/category.js";
import Cookies from "js-cookie";
import userService from "@/api/userService";
import accountService from "@/api/systemSetting/account/accountService";
import crypt from "@/utils/crypt.js";
import cacheService from "@/api/cacheService.js";
import aboutService from "@/api/systemSetting/about/aboutService.js";
import { removeAudioDetectFlag } from "@/utils/checkAutoplaySupport";
import utils from "@/utils/utils.js";
const { trim } = utils;
import { getDefaultErrorMsg } from "./utils/config";
import { getToken } from "@/utils/auth";
import recordService from "@/api/discovery/recordService";
import resourceService from "@/api/cmdb/resourceService";

export default {
  name: "Login",
  components: { SocialSign },
  data() {
    return {
      licenseStatusLoading: false,
      loginForm: {
        name: "",
        password: "",
      },
      loginRules: {
        name: [{ required: true, trigger: "blur", message: "请输入账户" }],
        password: [{ required: true, trigger: "blur", message: "请输入密码" }],
      },
      passwordType: "password",
      capsTooltip: false,
      loading: false,
      cfmBtnLoading: false,
      licenseFile: null,
      remember: false,
      redirect: undefined,
      otherQuery: {},
      version: PRO_VERSION,
      loginMsg: null,
      errorMsg: getDefaultErrorMsg(),
      lockAccountVisible: false,
      showCertificate: false,
      confirmForm: {
        fileName: "",
      },
      certificateSuccess: false,
      systemLogoWidth: 44,
      resizeObserver: null,
      ratio: 1,
    };
  },
  computed: {
    ...mapState({
      systemName: (state) => state.app.systemName,
      systemLogo(state) {
        const systemLogo = state.app.systemLogo;
        if (systemLogo) {
          this.measureSystemLogoWidth(systemLogo);
        }
        return systemLogo;
      },
      systemAuthorization: (state) => state.app.systemAuthorization,
      loginPageShowing: (state) => state.app.loginPageShowing,
    }),
    licenseStatusLoaded() {
      return !this.licenseStatusLoading;
    },
  },
  watch: {
    $route: {
      handler: function (route) {
        const query = route.query;
        if (query) {
          this.redirect = query.redirect;
          this.otherQuery = this.getOtherQuery(query);
        }
      },
      immediate: true,
    },
  },
  created() {
    const token = getToken();
    if (token) {
      this.$toPage({ path: "/" });
      return;
    }
    this.remember = Cookies.get("remember") === "true" ? true : false;
    if (this.remember) {
      this.loginForm.password = crypt.decrypt(Cookies.get("password"));
    } else {
      Cookies.remove("password");
    }
    this.loginForm.name = Cookies.get("userName");

    this.licenseStatusLoading = true;
    this.checkLicenseStatus()
      .finally(() => {
        this.licenseStatusLoading = false;

        if (!this.showCertificate) {
          if (this.loginForm.name === "") {
            setTimeout(() => {
              this.$refs.name?.focus();
            }, 0);
          } else if (this.loginForm.password === "") {
            setTimeout(() => {
              this.$refs.password?.focus();
            }, 0);
          }
        }
      });
  },
  mounted() {
    if (!this.resizeObserver) {
      this.resizeObserver = new ResizeObserver((items) => {
        items.forEach(() => {
          this.resizeLoginImg();
        });
      });
      this.$nextTick(() => {
        if (!this.$refs.loginContainer) return;
        this.resizeObserver.observe(this.$refs.loginContainer);
      });
    }
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    // window.removeEventListener('storage', this.afterQRScan)
  },
  methods: {
    checkLicenseStatus() {
      return aboutService.queryLicenseStatus().then((res) => {
        if (res.status == 200) {
          if (res.data != 200) {
            this.loginMsg = {
              code: res.data,
            };
            this.showCertificate = true;
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },
    checkCapslock(e) {
      const { key } = e;
      this.capsTooltip = key && key.length === 1 && key >= "A" && key <= "Z";
    },
    showPwd() {
      if (this.passwordType === "password") {
        this.passwordType = "";
      } else {
        this.passwordType = "password";
      }
      this.$nextTick(() => {
        this.$refs.password.focus();
      });
    },
    handleLogin() {
      this.$refs.loginForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          this.errorMsg = getDefaultErrorMsg();
          this.$store
            .dispatch("user/userLogin", this.loginForm)
            .then(async (data) => {
              removeAudioDetectFlag();
              this.loginMsg = null;
              const initMenu = category.init();
              const initCache = cacheService.init();
              const p4 = this.$store.dispatch("user/getUserInfo");
              const p5 = accountService.cacheAccountMap();
              await Promise.all([initMenu, initCache, p4, p5]);
              setInterval(() => {
                userService.ping();
              }, 600000);
              this.$store.dispatch("tagsView/delAllViews", null, {
                root: true,
              });
              // 清除dialog计数
              this.$store.dispatch("app/resetDialog");
              const path =
                this.redirect != null &&
                this.redirect != "" &&
                this.redirect != "/login"
                  ? this.redirect
                  : "/";
              this.$toPage({ path: path, query: this.otherQuery });
              this.loading = false;
              Cookies.set("remember", this.remember);
              if (this.remember) {
                Cookies.set("password", crypt.encrypt(this.loginForm.password));
              } else {
                Cookies.remove("password");
              }
              Cookies.set("userName", this.loginForm.name);

              p4.then((res) => {
                const nowSkin = res.skin || "light";
                window.localStorage.setItem("theme", nowSkin);
                this.$store.dispatch("app/setTheme", nowSkin);

                const arr = ["light", "dark"];
                arr.forEach((item) => {
                  document.body.classList.remove(item);
                });
                document.body.classList.add(nowSkin);
              });

              this.detectDiscoverySituation();
            })
            .catch((errObj) => {
              console.log("handleLogin err:", errObj.msg);
              this.loading = false;
              if (errObj.code === 3000) {
                this.loginMsg = errObj;
                this.errorMsg.name = errObj.msg;
              } else if (errObj.code === 3001) {
                this.loginMsg = errObj;
                this.errorMsg.password = errObj.msg;
              } else if (errObj.code === 3002 || errObj.code === 3003) {
                if (trim(errObj?.msg) === "账号锁定") {
                  errObj.msg = "";
                }
                this.loginMsg = errObj;
                this.lockAccountVisible = true;
              } else if (
                errObj.code === 5000 ||
                errObj.code === 5001 ||
                errObj.code === 5002
              ) {
                this.loginMsg = errObj;
                this.showCertificate = true;
              } else {
                this.loginMsg = null;
                this.errorMsg = getDefaultErrorMsg();
                // this.$message.error(errObj.msg);
                this.$errorTip(errObj.msg);
              }
            });
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    },
    async detectDiscoverySituation() {
      // 判断发现结果
      let isShowTopoDiscovery = false;
      const recordRes = await recordService.page({
        pageNum: 1,
        pageSize: 15,
        filters: [],
        order: "",
        sort: { column: "startTime", order: "desc" },
      });

      const resourceRes = await resourceService.tree();

      if (recordRes.status === 200 && resourceRes.status === 200) {
        if (true || recordRes.data.total === 0 && resourceRes.data[0].count === 0) {
          window.localStorage.setItem('noResource', true);
          this.$hiteConfirm("检测到没有资源，是否开始自动发现？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }).then(() => {
            this.$toPage({
              name: "topology",
              params: { openDiscovery: true },
            });
          });
        }
      }
      // 判断资源结果
    },
    getOtherQuery(query) {
      return Object.keys(query).reduce((acc, cur) => {
        if (cur !== "redirect") {
          acc[cur] = query[cur];
        }
        return acc;
      }, {});
    },
    downloadCategory() {
      aboutService.licenseDownload();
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

        this.licenseFile = file;
        this.confirmForm.fileName = file.name;
      }
    },
    confirmCertificate() {
      if (this.licenseFile == null) {
        this.$message.warning("请完成许可证书注册！");
        return;
      }

      if (this.cfmBtnLoading) return;
      this.cfmBtnLoading = true;

      const formData = new FormData();
      formData.append("file", this.licenseFile);
      aboutService
        .licenseUpload(formData)
        .then((res) => {
          if (res.status == 200) {
            this.showCertificate = false;
          } else {
            this.showCertificate = true;
            this.$errorTip(res.message);
          }
        })
        .finally(() => {
          this.cfmBtnLoading = false;
        });
    },
    measureSystemLogoWidth(systemLogo) {
      let image = new Image();
      image.onload = () => {
        const w = image.width;
        const h = image.height;
        this.systemLogoWidth = (w / h) * 45;
      };
      image.src = "ops/api/v1/icon/download/" + systemLogo;
    },
    resizeLoginImg() {
      let nowWidth = this.$refs.loginContainer.offsetWidth;
      let nowHeight = this.$refs.loginContainer.offsetHeight;
      if (nowWidth / nowHeight > 1920 / 1086) {
        this.ratio = nowHeight / 1086;
      } else {
        this.ratio = nowWidth / 1920;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.login-container {
  height: 100vh;
  min-height: 100px;
  width: 100%;
  min-width: 600px;
  background: url(/static/images/login.svg) no-repeat;
  background-size: cover;
  // background-size: 100% 100%;
  user-select: none;
  position: relative;
  .login-animation-img {
    position: absolute;
    left: 294px;
    top: 200px;
  }
  .login-logo {
    position: absolute;
    top: 30px;
    left: 40px;
    height: 40px;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    .logo-name {
      display: inline-block;
      height: 40px;
      margin-left: 8px;
      font-size: 36px;
      font-weight: 500;
      color: #262626;
      line-height: 40px;
    }
  }
  .copy-right {
    position: absolute;
    bottom: 38px;
    width: 100%;
    text-align: center;
    > p {
      height: 22px;
      font-size: 16px;
      font-weight: 400;
      color: #262626;
      line-height: 22px;
    }
  }
  .login-block {
    width: 400px;
    height: 410px;
    position: absolute;
    top: 50%;
    transform: translateY(-251px);
    right: 16.7%;
    background: rgba(255, 255, 255, 0.6);
    backdrop-filter: blur(2px);
    box-shadow: 0px 0px 40px 0px rgba(26, 68, 131, 0.1),
      0px 0px 8px 0px rgba(26, 68, 131, 0.08);
    border-radius: 8px 8px 8px 8px;
    padding: 30px 20px 16px;
    .login-title {
      height: 32px;
      font-size: 24px;
      font-weight: 600;
      color: #262626;
      line-height: 32px;
      // text-align: center;
      // position: absolute;
      // left: 50%;
      // transform: translateX(-50%);
      // top: 96px;
    }
    .login-form {
      // position: absolute;
      // top: 140px;
      // bottom: 38px;
      // left: 50px;
      // right: 50px;
      margin-top: 32px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      ::v-deep {
        .el-input {
          .el-input__inner {
            border-radius: 0;
            background: #ffffff;
            border: 1px solid #d9d9d9;
            height: 40px;
            line-height: 38px;
            color: #211f1f;
            font-size: 14px;
            padding-left: 32px;
            &::placeholder {
              color: #262626;
            }
            &::-webkit-input-placeholder {
              color: #262626;
            }
            &::-moz-placeholder {
              color: #262626;
            }
            &::-ms-input-placeholder {
              color: #262626;
            }
          }
          .el-input__prefix,
          .el-input__suffix {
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

        .password {
          &.pshide {
            .el-input__inner {
              font-family: text-security-disc;
              -webkit-text-security: disc;
              -ms-text-security: disc;
              -moz-text-security: disc;
              -o-text-security: disc;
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
        color: #ff3131;
        line-height: 18px;
      }
    }

    .login-btn {
      height: 40px;
      line-height: 40px;
      width: 100%;
      padding: 0;
      margin-top: 40px;
      background: #147bf4;
      color: #ffffff;
      font-size: 14px;
      font-weight: 600;
    }

    .certificate-title {
      height: 32px;
      font-size: 24px;
      font-weight: 600;
      color: #262626;
      line-height: 32px;
      text-align: center;
      margin-bottom: 24px;
    }
    .certificate-body {
      padding-left: 9px;
      padding-right: 9px;
      padding-top: 32px;
      height: 165px;
      border-top: 1px solid #d9d9d9;
      .certificate-tip {
        height: 22px;
        font-size: 14px;
        font-weight: 400;
        color: #262626;
        line-height: 22px;
        text-align: center;
        width: 220px;
        margin: 0 auto;
      }
      .certificate-steps {
        margin: 25px auto 0;
        width: 220px;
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
              background: #39adff;
              font-size: 14px;
              font-weight: 400;
              color: #ffffff;
              text-align: center;
              opacity: 1;
              position: absolute;
              top: 0px;
              left: 0;
              z-index: 1;
            }
            &::after {
              position: absolute;
              content: "";
              width: 2px;
              background: #d9d9d9;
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
            color: #262626;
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
            animation: fadeInAnimation ease 0.3s;
            animation-iteration-count: 1;
            animation-fill-mode: forwards;
            .file-success,
            .file-remove {
              font-size: 12px;
            }
            .file-success {
              display: inline-block;
              color: #52bc47;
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
    }
  }
}
</style>
<style lang="scss">
.account-lock-dialog {
  .el-dialog__header {
    background: #ffffff;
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
    background: #ffffff;
    padding: 16px 24px 16px;
    .text {
      font-size: 14px;
      font-weight: 400;
      color: rgba(0, 0, 0, 0.6);
      padding-left: 32px;
      margin: 0;
    }
  }
  .el-dialog__footer {
    background: #ffffff;
    border: 0 none;
  }
}

.detect-audio-dialog {
  .dialog-wrapper {
    font-size: 14px;
    color: var(--basic-font-color);
    padding: 12px 24px;
    line-height: 22px;
    word-break: break-all;
    display: block;
    .link-to-kb {
      color: #39adff;
      cursor: pointer;
    }
  }
}
</style>
