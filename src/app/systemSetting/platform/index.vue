<template>
  <div class="systemInfo-container container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <template v-if="editable">
          <hite-button key="back" @click="handleBackClick">返回</hite-button>
          <hite-button
            :disabled="!unsaveObj[`form`]"
            key="save"
            :loading="saving"
            @click="save"
            >保存</hite-button
          >
        </template>
        <template v-else>
          <hite-button key="edit" @click="edit">编辑</hite-button>
        </template>
      </div>
      <section class="main-content">
        <hite-form
          class="content-form"
          :model="form"
          :rules="rules"
          :disabled="disabled"
          label-position="right"
          label-width="120px"
          ref="form"
        >
          <hite-collapse>
            <hite-collapse-item title="平台信息" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="系统名称" prop="systemName">
                      <hite-input
                        v-model="form.systemName"
                        :placeholder="placeholder"
                      ></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="浏览器名称" prop="systemTitle">
                      <hite-input
                        v-model="form.systemTitle"
                        :placeholder="placeholder"
                      ></hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="登录页系统名称"  prop="loginName">
                        <hite-input v-model="form.loginName" :placeholder="edite ? '请输入': ''" :readonly="!edite"></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item
                      class="form-item-logo"
                      label="系统LOGO"
                      prop="systemLogo"
                    >
                      <div class="avater">
                        <img-setting
                          ref="systemLogoImgSetting"
                          v-model="form.systemLogo"
                          category="product.logo"
                          auto-commit
                          :imgSize="24"
                          :disabled="disabled"
                        >
                          <template #blank>
                            <i class="iconfont iconfont-add">&#xe623;</i>
                          </template>
                        </img-setting>
                        <div class="avater-word" v-if="editable">
                          <span>建议大小：40x40</span>
                        </div>
                      </div>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item
                      class="form-item-logo"
                      label="浏览器LOGO"
                      prop="systemFavicon"
                    >
                      <div class="avater">
                        <img-setting
                          ref="systemFaviconImgSetting"
                          v-model="form.systemFavicon"
                          :acceptList="['.ico']"
                          category="product.favicon"
                          auto-commit
                          :imgSize="24"
                          :disabled="disabled"
                        >
                          <template #blank>
                            <i class="iconfont iconfont-add">&#xe623;</i>
                          </template>
                        </img-setting>
                        <div class="avater-word" v-if="editable">
                          <span>建议大小：32x32，仅支持ico格式</span>
                        </div>
                      </div>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="24">
                    <hite-form-item label="版权名称" prop="systemAuthorization">
                      <hite-input
                        v-model="form.systemAuthorization"
                        :placeholder="placeholder"
                        :maxlength="500"
                      ></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="24">
                    <hite-form-item label="" prop="tip">
                      <div class="avater-word" style="margin-left: 0">
                        适用于登录页和关于页显示
                      </div>
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="关于信息" name="2">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <el-col :span="24">
                      <hite-form-item label="服务单位" prop="providerCompany">
                        <hite-input
                          v-model="form.providerCompany"
                          :placeholder="placeholder"
                        ></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="24">
                      <hite-form-item label="公司电话" prop="companyPhone">
                        <hite-input
                          v-model="form.companyPhone"
                          :placeholder="placeholder"
                        ></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="24">
                      <hite-form-item label="公司网站" prop="companyWebsite">
                        <hite-input
                          v-model="form.companyWebsite"
                          :placeholder="placeholder"
                        ></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="二维码" prop="qrcode">
                      <div class="avater">
                        <img-setting
                          ref="qrcodeImgSetting"
                          v-model="form.qrcode"
                          category="product.qrcode"
                          auto-commit
                          :imgSize="24"
                          :disabled="disabled"
                        >
                          <template #blank>
                            <i class="iconfont iconfont-add">&#xe623;</i>
                          </template>
                        </img-setting>
                        <div class="avater-word" v-if="editable">
                          <span>建议大小：40x40</span>
                        </div>
                      </div>
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.form-item-logo {
  margin-top: 7px;
  margin-bottom: 12px;
}

.avater {
  display: flex;
}

.iconfont-add {
  color: #c7d0e5;
  font-size: 16px;
}

.avater-word {
  font-size: 14px;
  margin-left: 8px;
  display: flex;
  color: #8c8c8c;
  line-height: 22px;
}

::v-deep {
  .img-cover-box {
    width: 80px !important;
    height: 80px !important;
  }

  .img-noImg {
    border-color: var(--basic-border-color);
  }
}
</style>
