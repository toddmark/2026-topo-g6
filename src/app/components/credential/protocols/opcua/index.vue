<template>
  <hite-form
    :model="form"
    :rules="rules"
    :disabled="ifDetailMode"
    label-position="right"
    label-width="120px"
    ref="form"
    class="content-form"
  >
    <hite-collapse>
      <hite-collapse-item title="基本信息" name="1">
        <main class="content">
          <hite-row>
            <hite-col :span="12" key="name">
              <hite-form-item label="凭据标识" prop="name">
                <hite-input
                  v-model="form.name"
                  :disabled="ifEditMode"
                  :placeholder="inputPlaceholder"
                  maxlength="20"
                ></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" key="flag">
              <hite-form-item label="标记" prop="flag">
                <hite-select
                  v-model="form.flag"
                  enum="system_flag"
                  :disabled="true"
                  placeholder="自定义"
                ></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" key="protocol">
              <hite-form-item label="协议类型" prop="protocol">
                <hite-select
                  v-model="form.protocol"
                  :disabled="ifEditMode"
                  enum="monitor_credential_protocol"
                  @change="protocolChange"
                ></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" key="parameters.port">
              <hite-form-item label="端口" prop="parameters.port" required>
                <hite-input-number
                  v-model="form.parameters.port"
                  :max="8000"
                  :controls="false"
                  :placeholder="inputPlaceholder"
                  style="width: 100%"
                />
              </hite-form-item>
            </hite-col>

            <hite-col :span="12" key="parameters.opcuaSecurityPolicy">
              <hite-form-item
                label="安全策略"
                prop="parameters.opcuaSecurityPolicy"
              >
                <hite-select
                  v-model="form.parameters.opcuaSecurityPolicy"
                  :options="opcuaSecurityPolicies"
                  @change="opcuaSecurityPolicyChange"
                ></hite-select>
              </hite-form-item>
            </hite-col>

            <hite-col :span="12" key="parameters.opcuaMessageSecurityMode">
              <hite-form-item
                label="消息安全模式"
                prop="parameters.opcuaMessageSecurityMode"
              >
                <hite-select
                  v-model="form.parameters.opcuaMessageSecurityMode"
                  :options="opcuaMessageSecurityModes"
                ></hite-select>
              </hite-form-item>
            </hite-col>

            <hite-col :span="12" key="parameters.opcuaAuthType">
              <hite-form-item label="认证方式" prop="parameters.opcuaAuthType">
                <hite-select
                  v-model="form.parameters.opcuaAuthType"
                  :options="opcuaAuthTypes"
                  @change="opcuaAuthTypeChange"
                ></hite-select>
              </hite-form-item>
            </hite-col>

            <hite-col
              v-if="ifOpcuaAuthTypeAccount"
              :span="12"
              key="parameters.username"
            >
              <hite-form-item label="用户名" prop="parameters.username">
                <hite-input
                  v-model="form.parameters.username"
                  :placeholder="inputPlaceholder"
                  maxlength="50"
                ></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col
              v-if="ifOpcuaAuthTypeAccount"
              :span="12"
              key="parameters.password"
            >
              <hite-form-item label="密码" prop="parameters.password">
                <hite-input-password
                  v-model="form.parameters.password"
                  :placeholder="inputPlaceholder"
                  :maxlength="255"
                  :always-encrypted="
                    $$hiteConfig.global.config.isHideCredPwdSwitch
                  "
                ></hite-input-password>
              </hite-form-item>
            </hite-col>
            <hite-col :span="24" key="description">
              <hite-form-item label="描述" prop="description">
                <hite-input
                  v-model="form.description"
                  type="textarea"
                  :rows="3"
                  :placeholder="inputPlaceholder"
                  maxlength="255"
                ></hite-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </main>
      </hite-collapse-item>
      <hite-collapse-item title="资源范围" name="2">
        <main class="content">
          <hite-col :span="12" key="resourceClass">
            <hite-form-item label="资源类型" prop="resourceClass">
              <resource-meta
                v-model="form.resourceClass"
                :root="resourceMetaRoot"
                :placeholder="selectPlaceholder"
                ignore="Link,Subnet,device"
              ></resource-meta>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24" key="conditions">
            <hite-form-item label="IP范围" prop="conditions">
              <hite-ip-range
                v-model="form.conditions"
                :multiple="true"
                :disabled="ifDetailMode"
              ></hite-ip-range>
            </hite-form-item>
          </hite-col>
        </main>
      </hite-collapse-item>
    </hite-collapse>
  </hite-form>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
::v-deep {
  .el-input-number .el-input__inner {
    text-align: left;
  }
}
</style>
