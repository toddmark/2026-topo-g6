<template>
  <div class="container mib-container">
    <left-right-template :leftWidth="320" height="100%">
      <div class="leftsideBody" slot="leftside">
        <mib-tree 
          @nodeClick="getNodeInfo"
          @node-del="nodeDel"
          :currNodeId="currNodeId"
          showAction
          ref="mibTree"
        >
        <div class="btn-wrapper" title="导入" @click="popConfirmAlarm" slot="actions">
          <svg-icon
            icon-class="save-white"
            style="width: 16px; height: 16px"
            class-name="save-white"
          />
        </div>
        </mib-tree>
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <div class="btns-wrapper">
          <hite-button type="primary" v-if="form.id != null && (currNodeType == 1 || currNodeType == 2)" @click="openTest">测试</hite-button>
          <hite-button type="primary" v-if="mode == 'edit' && currNodeType == 'document'" @click="toReview">返回</hite-button>
          <hite-button type="primary" v-if="mode == 'review' && form.id != null && currNodeType == 'document'" @click="toEdit">编辑厂商</hite-button>
          <hite-button type="primary" v-if="mode == 'edit' && currNodeType == 'document'" @click="saveMib">保存</hite-button>
        </div>
        <section class="right-flexible-wrapper">
          <hite-form :model="form" :rules="mode == 'edit'? rules: null" label-position="right" label-width="120px" ref="form" class="content-form">
            <hite-collapse>
              <hite-collapse-item title="基本信息" name="1" v-if="currNodeType == 'document'">
                <main class="content">
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="厂商" prop="category">
                        <hite-select
                          v-model="form.category"
                          :options="manufacturerOptions"
                          placeholder="请选择"
                          :disabled="mode == 'review'"
                          clearable
                        ></hite-select>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="附件">
                        <span class="confirm-file" v-if="form.fileName != null && form.fileName != ''">
                          <a style="color:#39ADFF; line-height: 32px;" @click="downFile(form.id)">
                            <i class="el-icon-document"></i><span>{{ form.fileName }}</span>
                          </a>
                        </span>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                </main> 
              </hite-collapse-item>
              <hite-collapse-item title="MIB文件信息" name="2" v-if="currNodeType == 'document'">
                <main class="content">
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="名称">
                        <hite-input v-model="form.mibName" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="最后一次修订">
                        <hite-input :value="form.baseInfo && form.baseInfo.lastRevision" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="根节点">
                        <hite-input :value="form.baseInfo && form.baseInfo.rootNode" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="需要">
                        <hite-input :value="form.baseInfo && form.baseInfo.requires && form.baseInfo.requires.join('、')" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="组织">
                        <hite-input :value="form.baseInfo && form.baseInfo.organization" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col>
                      <hite-form-item label="描述">
                        <hite-input
                          :value="form.baseInfo && form.baseInfo.description"
                          type="textarea"
                          :rows="3"
                          readonly
                        ></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col>
                      <hite-form-item label="联系方式">
                        <hite-input
                          :value="form.baseInfo && form.baseInfo.contactInfo"
                          type="textarea"
                          :rows="2"
                          readonly
                        ></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                </main> 
              </hite-collapse-item>
              <hite-collapse-item title="MIB信息" name="3" v-else-if="currNodeType == 1 || currNodeType == 2">
                <main class="content">
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="名称">
                        <hite-input v-model="form.name" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="OID">
                        <hite-input v-model="form.oid" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="组合型">
                        <hite-input v-model="form.composedType" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="基本类型">
                        <hite-input v-model="form.baseType" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="地位">
                        <hite-input v-model="form.status" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="使用权">
                        <hite-input v-model="form.access" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="SMI类型">
                        <hite-input v-model="form.smiType" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="大小">
                        <hite-input v-model="form.size" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="模块">
                        <hite-input v-model="form.model" readonly></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row v-if="form.enumList != null">
                    <el-col>
                      <hite-form-item label="值列表">
                        <hite-input
                          :value="enumListHtml"
                          type="textarea"
                          :rows="3"
                          readonly
                        ></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col>
                      <hite-form-item label="描述">
                        <hite-input
                          v-model="form.description"
                          type="textarea"
                          :rows="3"
                          readonly
                        ></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                </main> 
              </hite-collapse-item>
            </hite-collapse>
          </hite-form>
        </section>
      </div>
    </left-right-template>
    <hite-dialog title="测试" :visible.sync="dialogTestVisible" width="1000px" height="336px" :close-on-click-modal="false" @close="closeTestDialog" :close-on-press-escape="false">
      <div class="dialog-wrapper">
        <hite-form :model="testForm" :rules="testRules" label-position="right" label-width="80px" ref="testForm" class="dialog-form">
          <hite-row>
            <el-col :span="12">
              <hite-form-item label="OID" prop="oid">
                <hite-input v-model="testForm.oid" readonly></hite-input>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="端口" prop="port">
                <hite-input v-model="testForm.port" placeholder="请输入"></hite-input>
              </hite-form-item>
            </el-col>
          </hite-row>
          <hite-row>
            <el-col :span="12">
              <hite-form-item label="IP地址" prop="ip">
                <!-- <hite-ip v-model="testForm.ip"></hite-ip> -->
                <hite-ip-range v-model="testForm.ip" modes="ip" default-mode="ip"></hite-ip-range>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="认证">
                <hite-radio-group v-model="testForm.authType" @change="authTypeChange">
                  <hite-radio label="visitKey">访问凭据</hite-radio>
                  <hite-radio label="manual">手动录入</hite-radio>
                </hite-radio-group>
              </hite-form-item>
            </el-col>
          </hite-row>
          <hite-row>
            <el-col :span="12" v-if="testForm.authType == 'visitKey'">
              <hite-form-item label="访问凭据" prop="credentialId">
                <hite-reference :items="visitKeyItems" paramKey="id" paramLabel="name" @closeItem="closeVisitKey" placeholder="请选择">
                  <div class="append-icon" @click="dialogVisitKeyVisible=true">
                    <svg-icon
                      icon-class="select"
                      style="width: 16px; height: 16px"
                      class-name="icon-search"
                    />
                  </div>
                </hite-reference>
              </hite-form-item>
            </el-col>
            <el-col :span="12" v-else-if="testForm.authType == 'manual'">
              <hite-form-item label="协议类型" prop="version">
                <hite-select
                  v-model="testForm.version"
                  @change="versionChange"
                  :options="[{
                    label: 'V1',
                    value: 1
                  }, {
                    label: 'V2C',
                    value: 2
                  }, {
                    label: 'V3',
                    value: 3
                  }]"
                  first
                ></hite-select>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="方式">
                <hite-radio-group v-model="testForm.handlerType" @change="handlerTypeChange">
                  <hite-radio :label="1">获取</hite-radio>
                  <hite-radio :label="2">获取下一个</hite-radio>
                  <hite-radio :label="3">获取表</hite-radio>
                  <hite-radio :label="4">设置</hite-radio>
                </hite-radio-group>
              </hite-form-item>
            </el-col>
          </hite-row>
          <hite-row v-if="testForm.version == 1 || testForm.version == 2">
            <el-col :span="12" v-if="testForm.handlerType != 4">
              <hite-form-item label="共同体名" prop="readCommunity">
                <hite-input
                  v-model="testForm.readCommunity"
                  placeholder="请输入"
                  maxlength="50"
                ></hite-input>
              </hite-form-item>
            </el-col>
            <el-col :span="12" v-else>
              <hite-form-item label="共同体名" prop="writeCommunity">
                <hite-input
                  v-model="testForm.writeCommunity"
                  placeholder="请输入"
                  maxlength="50"
                ></hite-input>
              </hite-form-item>
            </el-col>
          </hite-row>
          <hite-row v-if="testForm.version == 3">
            <hite-col :span="12">
              <hite-form-item label="用户名" prop="snmpV3Param.username">
                <hite-input
                  v-model="testForm.snmpV3Param.userName"
                  placeholder="请输入"
                  maxlength="50"
                ></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="安全级别" prop="snmpV3Param.security">
                <hite-select
                  v-model="testForm.snmpV3Param.security"
                  @change="securityChange"
                  :options="[{
                    label: 'auth_nopriv',
                    value: 2
                  }, {
                    label: 'auth_priv',
                    value: 3
                  }]"
                  first
                ></hite-select>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row v-if="testForm.version == 3">
            <hite-col :span="12">
              <hite-form-item label="认证协议" prop="snmpV3Param.authType">
                <hite-select
                  v-model="testForm.snmpV3Param.authType"
                  :options="[{
                    label: 'SHA',
                    value: 0
                  }, {
                    label: 'MD5',
                    value: 1
                  }, {
                    label: 'SHA256',
                    value: 2
                  }]"
                  first
                ></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="认证密码" prop="snmpV3Param.authPass">
                <hite-input
                  v-model="testForm.snmpV3Param.authPass"
                  placeholder="请输入"
                  maxlength="255"
                ></hite-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row v-if="testForm.version == 3 && testForm.snmpV3Param.security == 3">
            <hite-col :span="12">
              <hite-form-item label="加密协议" prop="snmpV3Param.privType">
                <hite-select
                  v-model="testForm.snmpV3Param.privType"
                  :options="[{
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
                  }]"
                  first
                ></hite-select>
              </hite-form-item>
            </hite-col>
            
            <hite-col :span="12">
              <hite-form-item label="加密密码" prop="snmpV3Param.privPass">
                <hite-input
                  v-model="testForm.snmpV3Param.privPass"
                  placeholder="请输入"
                  maxlength="255"
                ></hite-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row v-if="testForm.handlerType == 4">
            <hite-col :span="12">
              <hite-form-item label="数据类型" prop="snmpSetParam.dataType">
                <hite-select v-model="testForm.snmpSetParam.dataType" enum="snmp_data_type"></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="值" prop="snmpSetParam.value">
                <hite-input v-model="testForm.snmpSetParam.value"></hite-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row v-if="(testForm.handlerType != 3 && testResult[testForm.topic] != null) || (testForm.handlerType == 3 && testResult[testForm.topic] != null)">
            <el-tabs type="card" class="mib-card" ref="mibCard">
              <el-tab-pane label="执行日志" v-if="testResult[testForm.topic] != null">
                <div style="margin-left:8px;margin-right:8px;" :style="$$theme == 'dark'?{'background-color': '#171717' }:{}">
                  <div style="height: 400px; width: 100%; margin-left:8px; margin-top:8px; overflow:auto;">
                    <span style="overflow-wrap: break-word; 
                      font-size: 14px; text-align: left; line-height: 22px;">
                      <template v-for="(message, index) in testResult[testForm.topic]">
                        <span :style="$$theme == 'dark'?{'color': '#FFFFFF'}:{}" :key="index">{{ message}}<br /></span>
                      </template>
                    </span>
                    <div id="message_end" style="height: 1px;"></div>
                  </div>
                </div>
              </el-tab-pane>
              <el-tab-pane label="执行结果" v-if="testForm.handlerType == 3">
                <div style="margin-left:8px;margin-right:8px;" :style="$$theme == 'dark'?{'background-color': '#171717' }:{}">
                  <div style="height: 400px; width: 100%; margin-left:8px; margin-top:8px; overflow:auto;">
                    <!-- <hite-static-table
                      :value="testResultTable[testForm.topic]"
                      :config="testResultTableConfig"
                    >
                    </hite-static-table> -->
                  </div>
                </div>
              </el-tab-pane>
            </el-tabs>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeTestDialog">取消</hite-button>
        <hite-button type="primary" @click="test">执行</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="访问凭据" :visible.sync="dialogVisitKeyVisible" width="90%" height="80%">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            ref="visitKeyTable"
            v-model="visitKeyTableConfig"
            :page="visitKeyPage"
            @load="visitKeyLoadPage"
          >
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogVisitKeyVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmVisitKey">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="导入" :visible.sync="dialogImportVisible" width="30%">
      <hite-form
        :model="importForm"
        :rules="importRules"
        label-position="right"
        label-width="80px"
        ref="importForm"
        class="dialog-form"
      >
        <hite-form-item label="厂商" prop="manufacturer" style="margin-bottom: 3px">
          <hite-select
            v-model="importForm.manufacturer"
            enum="network_manufacturer"
            placeholder="请选择"
            clearable
          ></hite-select>
        </hite-form-item>
        <hite-form-item label="附件" prop="fileName">
          <a style="color: #46a0fc; line-height: 32px" @click="uploadFile"
            >点击上传</a>
          <form ref="fileform" style="display: none">
            <input type="file" ref="fileInput" @change="fileChange" />
          </form>
          <div
            class="file-list"
            v-if="importForm.fileName != null && importForm.fileName != ''"
          >
            <i class="el-icon-document"></i>
            <span>{{ importForm.fileName }}</span>
            <i class="file-success iconfont">&#xe63a;</i>
            <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
          </div>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogImportVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmImport">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper type="websocket" :topics="testForm.topic" v-if="listenTest" @beep="receiveResult"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .mib-container {
  }
  .el-tabs {
    &.mib-card {
      &.el-tabs--top {
        .el-tabs__header {
          margin-bottom: 0;
        }
        .el-tabs__content {
          border: 1px solid var(--el-collapse-item-border-color);
          border-top: 0 none;
          min-height: 40px;
        }
      }
    }
  }
</style>