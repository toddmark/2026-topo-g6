<template>
  <fragment>
    <hite-form ref="form" :model="params" label-width="120px" :disabled="started" :rules="rules">
      <hite-row :span="24" :gutter="20" style="margin-right: 25px">
        <hite-col :span="12">
          <hite-form-item label="采集器" prop="appId" key="appId">
            <sampling-select v-model="params.samplingId"></sampling-select>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row :span="24" :gutter="20" style="margin-right: 25px">
        <hite-col :span="12">
          <hite-form-item label="IP地址" prop="ipAddress" key="ipAddress">
            <hite-input v-model="params.ipAddress" maxlength="20" placeholder="请输入" />
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="端口" prop="port" key="port">
            <el-input-number v-model="params.port" :min="1" :max="8000" :controls="false" placeholder="请输入"
              style="width:100%;" />
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="OID" prop="oid" key="oid">
            <oid-select v-model="params.oid" />
          </hite-form-item>
        </hite-col>

        <el-col :span="12">
          <hite-form-item label="访问凭据" key="visitKey">
            <hite-reference :items="props.visitKeyItems" paramKey="id" paramLabel="name" @closeItem="closeVisitKey"
              placeholder="请选择">
              <div class="append-icon" @click="dialogVisitKeyVisible = true">
                <svg-icon icon-class="select" style="width: 16px; height: 16px" class-name="icon-search" />
              </div>
            </hite-reference>
          </hite-form-item>
        </el-col>

        <hite-col :span="12">
          <hite-form-item label="版本" prop="version" key="version">
            <hite-radio-group v-model="params.version" :options="versionOpts" />
          </hite-form-item>
        </hite-col>

        <hite-col :span="12">
          <hite-form-item label="获取方式" prop="handlerType" key="handlerType">
            <hite-radio-group v-model="params.handlerType" :options="handlerTypeOpts" />
          </hite-form-item>
        </hite-col>

        <template v-if="params.version == 3">
          <el-col :span="12">
            <hite-form-item label="用户名" prop="snmpV3Param.userName" key="snmpV3Param.userName">
              <hite-input v-model="params.snmpV3Param.userName" placeholder="请输入" maxlength="50"></hite-input>
            </hite-form-item>
          </el-col>
          <el-col :span="12">
            <hite-form-item label="安全级别" prop="snmpV3Param.security" key="snmpV3Param.security">
              <hite-select v-model="params.snmpV3Param.security" :options="[{
                label: 'auth_nopriv',
                value: 2
              }, {
                label: 'auth_priv',
                value: 3
              }]"></hite-select>
            </hite-form-item>
          </el-col>
          <el-col :span="12">
            <hite-form-item label="认证协议" prop="snmpV3Param.authType" key="snmpV3Param.authType">
              <hite-select v-model="params.snmpV3Param.authType" :options="[{
                label: 'SHA',
                value: 0
              }, {
                label: 'MD5',
                value: 1
              }, {
                label: 'SHA256',
                value: 2
              }]"></hite-select>
            </hite-form-item>
          </el-col>
          <el-col :span="12">
            <hite-form-item label="认证密码" prop="snmpV3Param.authPass" key="snmpV3Param.authPass">
              <hite-input v-model="params.snmpV3Param.authPass" placeholder="请输入" maxlength="255"></hite-input>
            </hite-form-item>
          </el-col>
          <template v-if="params.snmpV3Param.security == 3">
            <el-col :span="12">
              <hite-form-item label="加密协议" prop="snmpV3Param.privType" key="snmpV3Param.privType">
                <hite-select v-model="params.snmpV3Param.privType" :options="[{
                  label: 'DES',
                  value: 0
                }, {
                  label: 'DESEDE',
                  value: 1
                }, {
                  label: 'AES128',
                  value: 2
                }, {
                  label: 'AES192',
                  value: 3
                }, {
                  label: 'AES256',
                  value: 4
                }]"></hite-select>
              </hite-form-item>
            </el-col>

            <el-col :span="12">
              <hite-form-item label="加密密码" prop="snmpV3Param.privPass" key="snmpV3Param.privPass">
                <hite-input v-model="params.snmpV3Param.privPass" placeholder="请输入" maxlength="255"></hite-input>
              </hite-form-item>
            </el-col>
          </template>
        </template>

        <template v-if="params.handlerType == 4">
          <el-col :span="12">
            <hite-form-item label="数据类型" prop="snmpSetParam.dataType" key="snmpSetParam.dataType">
              <hite-select v-model="params.snmpSetParam.dataType" enum="snmp_data_type"></hite-select>
            </hite-form-item>
          </el-col>
          <el-col :span="12">
            <hite-form-item label="值" prop="snmpSetParam.value" key="snmpSetParam.value">
              <hite-input v-model="params.snmpSetParam.value"></hite-input>
            </hite-form-item>
          </el-col>
        </template>

        <template v-if="params.version == 1 || params.version == 2">
          <template v-if="params.handlerType == 4">
            <el-col :span="12">
              <hite-form-item label="共同体名" prop="writeCommunity" key="writeCommunity">
                <hite-input v-model="params.writeCommunity" placeholder="请输入" maxlength="50"></hite-input>
              </hite-form-item>
            </el-col>
          </template>
          <template v-else>
            <el-col :span="12">
              <hite-form-item label="共同体名" prop="readCommunity" key="readCommunity">
                <hite-input v-model="params.readCommunity" placeholder="请输入" maxlength="50"></hite-input>
              </hite-form-item>
            </el-col>
          </template>
        </template>

        <hite-col :span="12">
          <hite-form-item label="超时时间(毫秒)" prop="timeout" key="timeout">
            <el-input-number v-model="params.timeout" :min="500" :max="30000" :controls="false" placeholder="请输入"
              style="width:100%;" />
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row :span="24" :gutter="20" style="margin-right: 25px">
        <hite-col :span="24">
          <hite-form-item label="执行结果" key="result">
            <screen :messages="messages"></screen>
          </hite-form-item>
        </hite-col>
      </hite-row>
    </hite-form>
    <hite-dialog title="访问凭据" :visible.sync="dialogVisitKeyVisible" width="90%" height="80%">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="visitKeyTable" v-model="visitKeyTableConfig" :page="visitKeyPage"
            @load="visitKeyLoadPage">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogVisitKeyVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmVisitKey">确定</hite-button>
      </div>
    </hite-dialog>
  </fragment>
</template>

<script>
import visitKeyService from "@/api/monitor/visitKeyService";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import oidSelect from '@/app/components/oid/select/index.vue';
import screen from "./screen.vue";
import { handlerTypeOpts, versionOpts } from "./config";

export default {
  components: {
    samplingSelect,
    oidSelect,
    screen
  },
  model: {
    prop: ["params"],
    event: ["change"],
  },
  props: {
    params: {
      type: Object,
      require: true
    },
    props: {
      type: Object,
      default: () => ({
        visitKeyItems: null,
      }),
    },
    started: {
      default: false
    },
    messages: {
      type: Array
    },
  },
  data() {
    return {
      handlerTypeOpts,
      versionOpts,
      rules: {
        port: [
          { required: true, message: '请输入端口', trigger: 'blur' }
        ],
        ipAddress: [
          { required: true, message: '请输入IP地址', trigger: 'blur' }
        ],
        readCommunity: [
          { required: true, message: '请输入共同体名', trigger: 'blur' }
        ],
        writeCommunity: [
          { required: true, message: '请输入共同体名', trigger: 'blur' }
        ],
        'snmpV3Param.userName': [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
        'snmpSetParam.value': [
          { required: true, message: '请输入值', trigger: 'blur' }
        ],
      },
      dialogVisitKeyVisible: false,
      visitKeyPage: [],
      visitKeyTableConfig: {
        selectMode: "single",
        refresh: {
          topics: "monitor_credential"
        },
        columns: [
          { name: "name", label: "访问凭据标识", width: 100, type: "router", router: { name: "visitKeyDetail", params: "name" } },
          { name: "protocol", label: "协议类型", type: "enum", enum: "monitor_credential_protocol", width: 100, search: false },
          { name: "resourceClass", label: "资源类型", type: "meta", width: 120 },
          { name: "description", label: "描述", width: 150, sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }
        ],
        sort: { column: 'updatedTime', order: 'desc' },
      },
    }
  },
  watch: {
    "props.visitKeyItems": {
      handler(val) {
        if (val) {
          this.handleVisitKeyChange(val);
        }
      },
      immediate: true,
    }
  },
  created() {
  },
  methods: {
    validate() {
      return new Promise((resolve, reject) => {
        let v = this.$refs.form;
        if (v != null && v.validate != null) {
          v.validate((valid, info) => {
            if (valid) {
              resolve(valid);
            } else {
              reject(info);
            }
          });
        } else {
          resolve(true);
        }
      });
    },
    closeVisitKey() {
      this.props.visitKeyItems = null
      this.params.version = null
      this.params.readCommunity = null
      this.params.writeCommunity = null
      this.params.snmpV3Param.userName = null
      this.params.snmpV3Param.security = null
      this.params.snmpV3Param.authType = null
      this.params.snmpV3Param.authPass = null
      this.params.snmpV3Param.privType = null
      this.params.snmpV3Param.privPass = null
    },
    confirmVisitKey() {
      const selectedVisitKey = this.$refs.visitKeyTable.getSelection()
      if (selectedVisitKey == null) {
        this.$message({
          message: '请选择访问凭据',
          type: 'warning'
        });
        return
      }
      
      this.props.visitKeyItems = selectedVisitKey;
      this.handleVisitKeyChange(selectedVisitKey);

      this.dialogVisitKeyVisible = false
    },
    handleVisitKeyChange() {
      if (this.props.visitKeyItems.protocol == 'snmp') {
        this.params.version = 2
        this.params.readCommunity = this.props.visitKeyItems.parameters.communityRead
        this.params.writeCommunity = this.props.visitKeyItems.parameters.communityWrite
      } else if (this.props.visitKeyItems.protocol == 'snmpv3') {
        this.params.version = 3
        this.params.snmpV3Param.userName = this.props.visitKeyItems.parameters.username
        this.params.snmpV3Param.security = this.props.visitKeyItems.parameters.security
        this.params.snmpV3Param.authType = this.props.visitKeyItems.parameters.authType
        this.params.snmpV3Param.authPass = this.props.visitKeyItems.parameters.authPass
        this.params.snmpV3Param.privType = this.props.visitKeyItems.parameters.privType
        this.params.snmpV3Param.privPass = this.props.visitKeyItems.parameters.privPass
      }
      console.log('this.props.visitKeyItems:', this.props.visitKeyItems);
    },
    visitKeyLoadPage(config) {
      if (!config) {
        config = { filters: [] }
      }
      config.filters.push({ column: 'protocol', comparison: "IN", params: ["snmp", "snmpv3"], condition: "AND" })
      visitKeyService.queryVisitKey(config).then(res => {
        if (res.status == 200) {
          this.visitKeyPage = res.data.rows;
          this.visitKeyTableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
  },
};
</script>

<style lang="scss"></style>