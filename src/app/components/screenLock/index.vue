<template>
  <div v-show="showLock" class="screen-lock-container">
    <div
      class="screen-lock-mask"
      v-show="!ifShowLockForm"
      @click="showLockFrom"
    ></div>
    <transition name="fade">
      <div class="screen-lock" v-show="ifShowLockForm">
        <transition name="fade-form">
          <div class="lock-form-container">
            <div class="avatar">
              <hite-img
                class="avatar-img"
                v-if="avatar"
                :code="avatar"
                style="height: 100%; width: 100%"
              />
              <img
                v-else
                class="avatar-img"
                referrerpolicy="no-referrer"
                src="@/icons/img/avatar-man.png"
                style="width: 100%; height: 100%"
              />
            </div>
            <div class="account-name">{{ name }}</div>
            <el-form
              class="lock-form"
              ref="form"
              :model="form"
              :rules="rules"
              label-width="0px"
              @submit.native.prevent
              @keyup.enter.native="onSubmit"
            >
              <el-form-item
                label=""
                prop="password"
                key="password"
                :error="errorMsg.password"
              >
                <hite-input-password
                  v-model="form.password"
                  class="input-password"
                  ref="passwordIpt"
                  placeholder="密码"
                  prefix-icon="el-icon-lock"
                >
                </hite-input-password>
              </el-form-item>
              <el-form-item class="submit-btn-form-item">
                <hite-button
                  class="submit-btn"
                  :loading="submiting"
                  @click="onSubmit"
                  >确认</hite-button
                >
              </el-form-item>
            </el-form>
          </div>
        </transition>
      </div>
    </transition>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.screen-lock-container {
  .screen-lock-mask {
    position: fixed;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    z-index: 1111111112;
  }
  .screen-lock {
    position: fixed;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    z-index: 1111111111;
    background: rgba(0, 0, 0, 0.2);
    backdrop-filter: blur(16px);
    display: flex;
    align-items: center;
    justify-content: center;
    .lock-form-container {
      width: 390px;
      padding: 50px 14px 27px;
      background: var(--basic-bg-color);
      box-shadow: 0px 0px 40px 0px rgba(26, 68, 131, 0.1),
        0px 0px 8px 0px rgba(26, 68, 131, 0.08);
      border-radius: 8px;
      position: relative;
      top: -40px;
      .avatar {
        position: absolute;
        width: 80px;
        height: 80px;
        border-radius: 50%;
        left: 50%;
        top: -40px;
        transform: translateX(-50%);
        .avatar-img {
          border-radius: 50%;
          background: var(--basic-bg-color);
          overflow: hidden;
          padding: 1px;
        }
      }
      .account-name {
        color: var(--basic-font-color);
        font-size: 16px;
        font-weight: 600;
        text-align: center;
        line-height: 24px;
      }
      .lock-form {
        margin-top: 8px;
        ::v-deep {
          .el-form-item {
            padding-right: 0 !important;
            margin-bottom: 16px;
          }
        }
        .input-password {
          font-size: 16px;
          ::v-deep {
            .el-input__inner {
              height: 40px;
              padding-right: 30px;
              padding-left: 30px;
              // &::placeholder {
              //   color: var(--basic-font-color);
              // }
            }
            .el-input__icon {
              line-height: 40px;
              color: #98989c;
            }
            .el-input__prefix {
              left: 7px;
            }
            .el-input__suffix {
              height: 40px;
              line-height: 40px;
              right: 10px;
              .el-input__suffix-inner .svg-icon {
                width: 16px;
                height: 16px;
              }
            }
          }
        }
        .submit-btn-form-item {
          margin-bottom: 0;
          .submit-btn {
            padding-top: 0;
            padding-bottom: 0;
            line-height: 40px;
            width: 100%;
          }
        }
      }
    }
  }
}
</style>
