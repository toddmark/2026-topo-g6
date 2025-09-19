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
        <div class="btn-wrapper" title="导入" v-if="$hasPermission('operation:mib:add')" @click="popConfirmAlarm" slot="actions">
          <i class="iconfont" style="width: 16px; height: 16px;" :style="$$theme == 'dark'? 'color: #C7D0E5': 'color: #39ADFF'">&#xe682;</i>
        </div>
        </mib-tree>
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <div class="btns-wrapper">
          <hite-button v-if="form.id != null && (currNodeType == 1 || currNodeType == 2)" @click="openTest" key="openTest">测试</hite-button>
          <hite-button v-if="mode == 'edit' && currNodeType == 'document'" @click="toReview" key="toReview">返回</hite-button>
          <hite-button v-if="mode == 'review' && form.id != null && currNodeType == 'document'" permission="operation:mib:edit" @click="toEdit" key="toEdit">编辑厂商</hite-button>
          <hite-button v-if="mode == 'edit' && currNodeType == 'document'" :disabled="!unsave" @click="saveMib" key="saveMib">保存</hite-button>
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
                          @change="manufacturerChange"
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
                      <hite-form-item label="状态">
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
    <hite-dialog title="测试" class="common-dialog" :visible.sync="dialogTestVisible" width="1000px" height="336px" :close-on-click-modal="false" @close="closeTestDialog" :close-on-press-escape="false" :append-to-body="false">
      <div class="dialog-wrapper">
        <hite-form :model="testForm" :rules="testRules" label-position="right" label-width="80px" ref="testForm" :disabled="started" class="dialog-form">
          <hite-row>
            <el-col :span="12">
              <hite-form-item label="OID" prop="oid">
                <oid-select v-model="testForm.oid"></oid-select>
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
              <hite-form-item label="IP地址" prop="ipAddress" key="ipAddress">
                <ip-picker
                  v-model="testForm.ipAddress"
                  need-fetch-credential
                  auto-fetch-credential
                  need-fetch-sampling
                  :protocols="['snmp']"
                  @resource-change="ipPickerResourceChange"
                />
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="协议类型" prop="version">
                <div style="display: flex; justify-content: flex-start; align-items: center;">
                  <hite-select
                    v-model="testForm.version"
                    @change="versionChange"
                    :options="[{
                      label: 'V1',
                      value: 1
                    }, {
                      label: 'V1/V2C',
                      value: 2
                    }, {
                      label: 'V3',
                      value: 3
                    }]"
                  ></hite-select>
                  <div class="visitKey-btn">
                    <div class="append-icon" @click="dialogVisitKeyVisible=true">
                      <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                    </div>
                  </div>
                </div>
              </hite-form-item>
            </el-col>
          </hite-row>
          <hite-row v-if="testForm.version == 3">
            <hite-col :span="12">
              <hite-form-item label="用户名" prop="snmpV3Param.userName">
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
                    label: 'authNoPriv',
                    value: 2
                  }, {
                    label: 'authPriv',
                    value: 3
                  }]"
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
                ></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="认证密码" prop="snmpV3Param.authPass">
                <hite-input-password
                  v-model="testForm.snmpV3Param.authPass"
                  placeholder="请输入"
                  maxlength="255"
                  :always-encrypted="
                    $$hiteConfig.global.config.isHideCredPwdSwitch
                  "
                ></hite-input-password>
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
                ></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="加密密码" prop="snmpV3Param.privPass">
                <hite-input-password
                  v-model="testForm.snmpV3Param.privPass"
                  placeholder="请输入"
                  maxlength="255"
                  :always-encrypted="
                    $$hiteConfig.global.config.isHideCredPwdSwitch
                  "
                ></hite-input-password>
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
          <hite-row>
            <el-col :span="12" v-if="[1, 2].some(v => v == testForm.version) && testForm.handlerType != 4">
              <hite-form-item label="共同体名" prop="readCommunity">
                <hite-input-password
                  v-model="testForm.readCommunity"
                  placeholder="请输入"
                  maxlength="50"
                  :always-encrypted="
                    $$hiteConfig.global.config.isHideCredPwdSwitch
                  "
                ></hite-input-password>
              </hite-form-item>
            </el-col>
            <el-col :span="12" v-else-if="[1, 2].some(v => v == testForm.version)">
              <hite-form-item label="共同体名" prop="writeCommunity">
                <hite-input-password
                  v-model="testForm.writeCommunity"
                  placeholder="请输入"
                  maxlength="50"
                  :always-encrypted="
                    $$hiteConfig.global.config.isHideCredPwdSwitch
                  "
                ></hite-input-password>
              </hite-form-item>
            </el-col>
          </hite-row>
          <hite-row>
            <el-col :span="12">
              <hite-form-item label="执行命令">
                <hite-radio-group v-model="testForm.handlerType" @change="handlerTypeChange">
                  <hite-radio :label="1">Get</hite-radio>
                  <hite-radio :label="2">Get Next</hite-radio>
                  <hite-radio :label="3">Table View</hite-radio>
                  <hite-radio :label="4">Set</hite-radio>
                </hite-radio-group>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="采集器" prop="appId">
                <sampling-select v-model="testForm.appId" v-if="dialogTestVisible"/>
              </hite-form-item>
            </el-col>
          </hite-row>
          <hite-row v-if="testResult != null && testResult.length > 0">
            <el-tabs type="card" class="mib-card" ref="mibCard">
              <el-tab-pane label="执行日志">
                <div style="padding:8px;" :style="$$theme == 'dark'?{'background-color': '#171717' }:{}">
                  <div style="height: 400px; overflow:auto;">
                    <span style="overflow-wrap: break-word;
                      font-size: 14px; text-align: left; line-height: 22px;">
                      <template v-for="(message, index) in testResult">
                        <span :style="$$theme == 'dark'?{'color': '#FFFFFF'}:{}" :key="index">{{ message}}<br /></span>
                      </template>
                    </span>
                    <div id="message_end" style="height: 1px;"></div>
                  </div>
                </div>
              </el-tab-pane>
              <el-tab-pane label="执行结果" v-if="testForm.handlerType == 3 &&(currNode.data.nodeType == 1 || currNode.data.nodeType == 3)">
                <div style="padding:8px;" :style="$$theme == 'dark'?{'background-color': '#171717' }:{}">
                  <div style="height: 400px; overflow:auto;">
                    <hite-static-table
                      :value="testResultTable"
                      :config="testResultTableConfig"
                    >
                    </hite-static-table>
                  </div>
                </div>
              </el-tab-pane>
            </el-tabs>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeTestDialog">取消</hite-button>
        <hite-button :loading="started" @click="test">执行</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="访问凭据" class="common-dialog" top="8vh" :visible.sync="dialogVisitKeyVisible" width="90%" height="80%" @close="dialogVisitKeyVisible = false">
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
        <hite-button type="default" @click="dialogVisitKeyVisible = false">取消</hite-button>
        <hite-button @click="confirmVisitKey">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="导入" class="common-dialog" :visible.sync="dialogImportVisible" width="30%" @close="dialogImportVisible = false" v-loading="importMibLoading">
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
            :options="manufacturerOptions"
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
            <div class="file-status clearfix">
              <i class="file-success iconfont">&#xe63a;</i>
              <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
            </div>
          </div>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogImportVisible = false">取消</hite-button>
        <hite-button @click="confirmImport">确定</hite-button>
      </div>
    </hite-dialog>
    <importLogDialog ref="importLogDialog" />
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .mib-container {
    .visitKey-btn {
      background: transparent;
      border: 1px solid var(--basic-border-color);
      text-align: center;
      margin-left: 2px;
      border-radius: 4px 4px 4px 4px;

      .append-icon {
        padding-left: 12px;
        padding-right: 12px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: #39ADFF;
      }
    }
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
  .file-list {
    height: 32px;
    line-height: 32px;
    margin-right: 5px;
    .file-status {
      float: right;
      .file-success, .file-remove {
        font-size: 12px;
      }
      .file-success {
        display: inline-block;
        color: #52BC47;
      }
      .file-remove {
        display: none;
        color: #606266;
        cursor: pointer;
      }
    }
    &:hover {
      .file-status {
        .file-success {
          display: none;
        }
        .file-remove {
          display: inline-block;
        }
      }
    }
  }
</style>
