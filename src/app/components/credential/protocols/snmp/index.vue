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
            <hite-col :span="12" key="parameters.snmpVersion">
              <hite-form-item label="协议版本" prop="parameters.snmpVersion">
                <hite-select
                  v-model="form.parameters.snmpVersion"
                  :options="snmp2SnmpVersion"
                  @change="snmpVersionChange"
                />
              </hite-form-item>
            </hite-col>
            <template v-if="ifV3">
              <hite-col :span="12" key="parameters.username">
                <hite-form-item label="用户名" prop="parameters.username">
                  <hite-input
                    v-model="form.parameters.username"
                    :placeholder="inputPlaceholder"
                    maxlength="50"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12" key="parameters.security">
                <hite-form-item label="安全级别" prop="parameters.security">
                  <hite-select
                    v-model="form.parameters.security"
                    :options="securityOpts"
                    first
                  ></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12" key="parameters.authType">
                <hite-form-item label="认证协议" prop="parameters.authType">
                  <hite-select
                    v-model="form.parameters.authType"
                    :options="authTypeOpts"
                    first
                  ></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12" key="parameters.authPass">
                <hite-form-item label="认证密码" prop="parameters.authPass">
                  <hite-input-password
                    v-model="form.parameters.authPass"
                    :placeholder="inputPlaceholder"
                    maxlength="255"
                    :always-encrypted="
                      $$hiteConfig.global.config.isHideCredPwdSwitch
                    "
                  ></hite-input-password>
                </hite-form-item>
              </hite-col>
            </template>
            <template v-if="ifV3 && ifAuthPriv">
              <hite-col :span="12" key="parameters.privType">
                <hite-form-item label="加密协议" prop="parameters.privType">
                  <hite-select
                    v-model="form.parameters.privType"
                    :options="privTypeOpts"
                    first
                  ></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12" key="parameters.privPass">
                <hite-form-item label="加密密码" prop="parameters.privPass">
                  <hite-input-password
                    v-model="form.parameters.privPass"
                    :placeholder="inputPlaceholder"
                    maxlength="255"
                    :always-encrypted="
                      $$hiteConfig.global.config.isHideCredPwdSwitch
                    "
                  ></hite-input-password>
                </hite-form-item>
              </hite-col>
            </template>
            <hite-col v-if="ifV2 || ifV1" :span="12" key="parameters.communityRead">
              <hite-form-item
                label="读共同体名"
                prop="parameters.communityRead"
              >
                <hite-input-password
                  v-model="form.parameters.communityRead"
                  :placeholder="inputPlaceholder"
                  maxlength="50"
                  :always-encrypted="
                    $$hiteConfig.global.config.isHideCredPwdSwitch
                  "
                ></hite-input-password>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12" key="parameters.port">
              <hite-form-item label="端口" prop="parameters.port">
                <hite-input-number
                  v-model="form.parameters.port"
                  :max="99999"
                  :controls="false"
                  :placeholder="inputPlaceholder"
                  style="width: 100%"
                />
              </hite-form-item>
            </hite-col>
            <hite-col v-if="ifV2 || ifV1" :span="12" key="parameters.communityWrite">
              <hite-form-item
                label="写共同体名"
                prop="parameters.communityWrite"
              >
                <hite-input-password
                  v-model="form.parameters.communityWrite"
                  :placeholder="inputPlaceholder"
                  maxlength="50"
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
          <hite-col :span="24">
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

<style lang="scss" scoped></style>
