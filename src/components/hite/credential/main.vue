<template>
  <section>
    <hite-form
      label-position="right"
      label-width="120px"
      ref="form"
      class="content-form"
    >
      <hite-collapse>
        <hite-collapse-item
          v-for="(form, index) in collapseArr"
          :title="`${form.protocol} 访问凭据`"
          :name="index.toString()"
        >
          <!-- {{ data[form.protocol] }} -->
          <main class="content">
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="连接状态" prop="name" key="status">
                  <el-link
                    :underline="false"
                    :type="getStatus(data[form.protocol])"
                    v-if="data[form.protocol].status === -1"
                    >断开</el-link
                  >
                  <el-link
                    :underline="false"
                    :type="getStatus(data[form.protocol])"
                    v-if="data[form.protocol].status === 1"
                    >连接</el-link
                  >
                  <el-link
                    :underline="false"
                    :type="getStatus(data[form.protocol])"
                    v-if="data[form.protocol].status === 0"
                    >未知</el-link
                  >
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label=" " prop="name" key="status">
                </hite-form-item>
              </hite-col>
              <!-- {{ form }} -->
              <hite-col :span="12">
                <hite-form-item label="凭据标识" prop="name" key="name">
                  <hite-input v-model="form.name" :disabled="true"></hite-input>
                  <div class="show-button">
                    <hite-button-group>
                      <hite-button @click="reconnect(mode.id, form.id)"
                        >测试</hite-button
                      >
                      <hite-button @click="changeRule(form.protocol, form.id)"
                        >更改</hite-button
                      >
                    </hite-button-group>
                  </div>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="标记" prop="flag" key="flag">
                  <hite-select
                    v-model="form.flag"
                    enum="system_flag"
                    :disabled="true"
                  ></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item
                  label="资源类型"
                  prop="resourceClass"
                  key="resourceClass"
                >
                  <resource-meta
                    v-model="form.resourceClass"
                    :root="''"
                    :disabled="true"
                  ></resource-meta>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="协议类型" prop="protocol" key="protocol">
                  <hite-select
                    v-model="form.protocol"
                    enum="monitor_credential_protocol"
                    :disabled="true"
                  ></hite-select>
                </hite-form-item>
              </hite-col>
              <template
                v-if="
                  form.protocol == 'ssh' ||
                  form.protocol == 'jdbc' ||
                  form.protocol == 'snmpv3' ||
                  form.protocol == 'wmi'
                "
              >
                <hite-col :span="12">
                  <hite-form-item
                    label="用户名"
                    prop="parameters.username"
                    key="parameters.username"
                  >
                    <hite-input
                      type="password"
                      v-model="form.parameters.username"
                      readonly="readonly"
                      :ref="`${form.protocol}-username`"
                    ></hite-input>
                    <div class="show-button">
                      <hite-button
                        @mousedown.native="
                          changeInputType(
                            $refs[`${form.protocol}-username`],
                            'text'
                          )
                        "
                        @mouseup.native="
                          changeInputType(
                            $refs[`${form.protocol}-username`],
                            'password'
                          )
                        "
                        >显示</hite-button
                      >
                    </div>
                  </hite-form-item>
                </hite-col>
                <hite-col
                  :span="12"
                  v-if="
                    form.protocol == 'ssh' ||
                    form.protocol == 'jdbc' ||
                    form.protocol == 'wmi'
                  "
                >
                  <hite-form-item
                    label="密码"
                    prop="parameters.password"
                    key="parameters.password"
                  >
                    <hite-input
                      type="password"
                      v-model="form.parameters.password"
                      readonly="readonly"
                      :ref="`${form.protocol}-pwd`"
                    ></hite-input>
                    <div class="show-button">
                      <hite-button
                        @mousedown.native="
                          changeInputType($refs[`${form.protocol}-pwd`], 'text')
                        "
                        @mouseup.native="
                          changeInputType(
                            $refs[`${form.protocol}-pwd`],
                            'password'
                          )
                        "
                        >显示</hite-button
                      >
                    </div>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12" v-else>
                  <hite-form-item
                    label="安全级别"
                    prop="parameters.security"
                    key="parameters.security"
                  >
                    <hite-select
                      v-model="form.parameters.security"
                      :options="[
                        {
                          label: 'auth_nopriv',
                          value: 2,
                        },
                        {
                          label: 'auth_priv',
                          value: 3,
                        },
                      ]"
                      :disabled="true"
                    ></hite-select>
                  </hite-form-item>
                </hite-col>
              </template>
              <template v-if="form.protocol == 'snmpv3'">
                <hite-col :span="12">
                  <hite-form-item
                    label="认证协议"
                    prop="parameters.authType"
                    key="parameters.authType"
                  >
                    <hite-select
                      v-model="form.parameters.authType"
                      :options="[
                        {
                          label: 'SHA',
                          value: 0,
                        },
                        {
                          label: 'MD5',
                          value: 1,
                        },
                        {
                          label: 'SHA256',
                          value: 2,
                        },
                      ]"
                      :disabled="true"
                    ></hite-select>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12">
                  <hite-form-item
                    label="认证密码"
                    prop="parameters.authPass"
                    key="parameters.authPass"
                  >
                    <hite-input
                      v-model="form.parameters.authPass"
                      maxlength="255"
                      readonly="readonly"
                    ></hite-input>
                  </hite-form-item>
                </hite-col>
              </template>
              <template
                v-if="
                  form.protocol == 'snmpv3' && form.parameters.security == 3
                "
              >
                <hite-col :span="12">
                  <hite-form-item
                    label="加密协议"
                    prop="parameters.privType"
                    key="parameters.privType"
                  >
                    <hite-select
                      v-model="form.parameters.privType"
                      :options="[
                        {
                          label: 'DES',
                          value: 0,
                        },
                        {
                          label: 'DESEDE',
                          value: 1,
                        },
                        {
                          label: 'AES128',
                          value: 2,
                        },
                        {
                          label: 'AES192',
                          value: 3,
                        },
                        {
                          label: 'AES256',
                          value: 4,
                        },
                      ]"
                      :disabled="true"
                    ></hite-select>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12">
                  <hite-form-item
                    label="加密密码"
                    prop="parameters.privPass"
                    key="parameters.privPass"
                  >
                    <hite-input
                      v-model="form.parameters.privPass"
                      maxlength="255"
                      readonly="readonly"
                    ></hite-input>
                  </hite-form-item>
                </hite-col>
              </template>
              <template
                v-if="
                  form.protocol === 'ssh' ||
                  form.protocol === 'snmp' ||
                  form.protocol === 'snmpv3'
                "
              >
                <!-- <hite-col :span="12" v-if="form.protocol === 'snmp'">
                    <hite-form-item label="共同体名" prop="parameters.community" key="parameters.community">
                      <hite-input
                        v-model="form.parameters.community"
                        maxlength="50" readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col> -->
                <hite-col :span="12" v-if="form.protocol === 'snmp'">
                  <hite-form-item
                    label="读共同体名"
                    prop="parameters.communityRead"
                    key="parameters.communityRead"
                  >
                    <hite-input
                      type="password"
                      v-model="form.parameters.communityRead"
                      maxlength="50"
                      readonly="readonly"
                      ref="snmpRef"
                    ></hite-input>
                    <div class="show-button">
                      <hite-button
                        @mousedown.native="
                          changeInputType($refs.snmpRef, 'text')
                        "
                        @mouseup.native="
                          changeInputType($refs.snmpRef, 'password')
                        "
                        >显示</hite-button
                      >
                    </div>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12">
                  <hite-form-item
                    label="端口"
                    prop="parameters.port"
                    key="parameters.port"
                  >
                    <hite-input
                      v-model="form.parameters.port"
                      readonly="readonly"
                    ></hite-input>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12" v-if="form.protocol === 'snmp'">
                  <hite-form-item
                    label="写共同体名"
                    prop="parameters.communityWrite"
                    key="parameters.communityWrite"
                  >
                    <hite-input
                      v-model="form.parameters.communityWrite"
                      maxlength="50"
                      readonly="readonly"
                      ref="snmpWriteRef"
                    ></hite-input>
                    <div class="show-button">
                      <hite-button
                        @mousedown.native="
                          changeInputType($refs.snmpWriteRef, 'text')
                        "
                        @mouseup.native="
                          changeInputType($refs.snmpWriteRef, 'password')
                        "
                        >显示</hite-button
                      >
                    </div>
                  </hite-form-item>
                </hite-col>
              </template>
              <hite-col :span="24">
                <hite-form-item
                  label="描述"
                  prop="description"
                  key="description"
                >
                  <hite-input
                    v-model="form.description"
                    type="textarea"
                    :rows="3"
                    readonly="readonly"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </main>
        </hite-collapse-item>
      </hite-collapse>
    </hite-form>

    <credential-select
      hidden
      ref="credentialSelect"
      v-model="currentClick.id"
      :protocol="currentClick.protocol"
      style="height: 25px; margin-top: -8px"
      @select="onSelect"
    ></credential-select>
  </section>
</template>

<script>
import credentialService from "@/api/monitor/credentialService.js";
import credentialSelect from "@/app/components/credential/select/index.vue";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import toolService from "@/api/operation/toolService.js";

export default {
  name: "HiteCredential",

  components: {
    resourceMeta,
    credentialSelect,
  },

  data() {
    const dictionaryCache = this.$store.getters.dictionaryInfo;
    let options = dictionaryCache.monitor_credential_protocol.options;

    let set = {};
    let data = {};
    for (let option of options) {
      set[option.value] = true;
      data[option.value] = {};
    }
    return {
      mode: this.$attrs.mode,
      collapseArr: [],
      set: set,
      data: data,
      currentClick: {},
    };
  },

  created() {
    this.getCredential();
  },

  mounted() {},

  methods: {
    getCredential() {
      credentialService
        .getResourceCredential(this.mode.id)
        .then((res) => {
          if (res.status == 200) {
            if (res.data != null) {
              for (let key in res.data) {
                this.$set(this.set, key, true);
                this.$set(this.data, key, res.data[key]);
                const credentialObj = res.data[key];
                credentialService.get(credentialObj.credential).then((res) => {
                  if (res.status === 200) {
                    this.collapseArr.push(res.data);
                    this.form = res.data ? res.data : {};
                  } else {
                    // this.$message.error(res.message);
                    this.$errorTip(res.message);
                  }
                });
              }
            }
          } else {
          }
        })
        .catch((err) => {});
    },

    getStatus(item) {
      if (item != null) {
        if (item.status === 1) {
          return "success";
        } else if (item.status === -1) {
          return "error";
        } else if (item.status === 0) {
          return "info";
        }
      }
      return "info";
    },

    changeInputType(ref, type) {
      ref[0].$el.firstElementChild.type = type;
    },

    reconnect(id, credentialId) {
      toolService
        .testConnection(id, credentialId)
        .then((res) => {
          if (res.status == 200) {
            if (res.data === true) {
              // this.test.result = 1;
              // this.test.message = "";
            } else {
              // this.test.result = -1;
              // this.test.message = "测试失败";
            }
            this.$success(res.message);
          } else {
            // this.test.message = "测试失败:" + res.message;
            // this.test.result = -1;
            this.$errorTip(res.message);
          }
        })
        .catch((err) => {
          // this.$errorTip("测试失败");
          this.test.result = -1;
          this.test.message = "测试失败";
        });
    },

    changeRule(protocol, id) {
      this.currentClick = {
        protocol,
        id,
      };
      this.$refs["credentialSelect"].openSelect();
    },

    onSelect(item) {
      this.$set(this.data, item.protocol, {
        credential: item.name,
        protocol: item.protocol,
        credentialId: item.id,
        status: 0,
        resourceId: this.id,
      });

      this.collapseArr = this.collapseArr.map((row) => {
        if (row.id === this.currentClick.id) {
          return {
            ...row,
            name: item.name,
          };
        }
        return row;
      });

      this.$emit("dirty");
    },

    $afterSave() {
      console.log("!", this.data);
      credentialService
        .setResourceCredential(this.mode.id, this.data)
        .then((res) => {});
    },
  },
};
</script>

<style lang="scss" scoped>
.show-button {
  position: absolute;
  right: 2px;
  top: 2px;
}
</style>
