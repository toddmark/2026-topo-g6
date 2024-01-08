<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="samplingTable" :config="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button type="primary" @click="addClick">新增</hite-button>
          </template>
          <template v-slot:row="data">
            <span
              v-if="data.column.name === 'status'"
              :class="getTramAlarmStatusColor(data.row.status)"
            >
              {{ data.row.status === "1" ? "启用" : "停用" }}
            </span>
            <hite-enum
              v-if="data.column.name === 'level'"
              :class="getLevelStatusColor(data.row.alarmLevel)"
              :value="data.row.alarmLevel"
              enum="monitor_detector_level"
            ></hite-enum>
          </template>
          <template v-slot:expand="expand">
            <hite-static-table
              ref="childTable"
              :config="childTableConfig"
              :value="getChildTablePage(expand)"
              no-hover
            >
              <template v-slot:row="data">
                <span
                  v-if="data.column.name === 'enable'"
                  :class="getTramEnableColor(data.row)"
                >
                  {{ getTramEnableText(data.row) }}
                </span>
                <span
                  v-if="data.column.name === 'ipRange'"
                  class="column-ipRange"
                >
                  {{ data.row.ipRange.join(", ") || "-" }}
                </span>
              </template>
            </hite-static-table>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog class="common-dialog" :visible.sync="add.visible" title="新增采集器" width="65%" top="9vh" :show-close="true">
      <main class="content">
        <hite-form v-if="add.visible" ref="add" label-width="90px" :model="add.data" :rules="add.rules" style="padding: 16px 53px 11px 85px;">
          <el-row>
            <el-col :span="12">
              <hite-form-item label="采集器名称" prop="label">
                <hite-input v-model="add.data.label" :max="20" placeholder="请输入"></hite-input>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="管理状态" prop="status">
                <hite-switch
                  v-model="add.data.status"
                  :active-color="$$theme === 'light' ? '#1890FF' : '#147BF4'"
                  inactive-color="#ff4949"
                  active-value="1"
                  inactive-value="0"
                  active-text="启用"
                  inactive-text="停用">
                </hite-switch>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="IP地址" prop="ip">
                <hite-ip v-model="add.data.ip"></hite-ip>
              </hite-form-item>
            </el-col>
            <el-col :span="24">
              <!-- <hite-form-item label="管理网段" prop="ipRange">
                <hite-ip-range v-model="add.data.ipRange" :multiple="true"></hite-ip-range>
              </hite-form-item> -->
              <hite-form-item label="描述" prop="description">
                <hite-input v-model="add.data.description" maxlength="255" type="textarea" :rows="3"
                  placeholder="请输入"></hite-input>
              </hite-form-item>
            </el-col>
          </el-row>
        </hite-form>
      </main>
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeAdd">取消</el-button>
        <el-button type="primary" @click="confirmAdd">确定</el-button>
      </span>
    </hite-dialog>
    <hite-dialog class="common-dialog" :visible.sync="edit.visible" title="编辑采集器" width="65%" top="9vh" :show-close="true">
      <main class="content">
        <hite-form v-if="edit.visible" ref="edit" :model="edit.data" :rules="edit.rules" label-width="90px" style="padding: 16px 53px 11px 85px;">
          <el-row>
            <el-col :span="12">
              <hite-form-item label="采集器名称" prop="label">
                <hite-input v-model="edit.data.label" placeholder="请输入"></hite-input>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="管理状态" prop="status">
                <hite-switch
                  v-model="edit.data.status"
                  :active-color="$$theme === 'light' ? '#1890FF' : '#147BF4'"
                  inactive-color="#ff4949"
                  active-value="1"
                  inactive-value="0"
                  active-text="启用"
                  inactive-text="停用">
                </hite-switch>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="IP地址" prop="ip">
                <hite-ip v-model="edit.data.ip"></hite-ip>
              </hite-form-item>
            </el-col>
            <el-col :span="22">
              <!-- <hite-form-item label="管理网段" label-width="150px" v-if="edit.data.appId != 'default-sampling' && edit.data.appId != 'default-trap'">
                <hite-ip-range v-model="edit.data.ipRange" :multiple="true"></hite-ip-range>
              </hite-form-item> -->
              <hite-form-item label="描述" prop="description">
                <hite-input v-model="edit.data.description" maxlength="255" type="textarea" :rows="3"
                  placeholder="请输入"></hite-input>
              </hite-form-item>
            </el-col>
          </el-row>
        </hite-form>
      </main>
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeEdit">取消</el-button>
        <el-button type="primary" @click="confirmEdit">确定</el-button>
      </span>
    </hite-dialog>
    <hite-dialog class="common-dialog" title="指标采集设置" :visible.sync="samplingDialogVisible" width="800px">
      <div class="dialog-wrapper" v-loading="samplingDialogLoading">
        <hite-form :model="samplingForm" :rules="samplingFormRules" label-position="right" label-width="100px" ref="samplingForm" class="dialog-form">
          <hite-row>
            <hite-form-item label="管理IP" prop="ipRange" key="ipRange">
              <hite-ip-range v-model="samplingForm.ipRange" :multiple="true"></hite-ip-range>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="描述" prop="description">
              <hite-input v-model="samplingForm.description" maxlength="255" type="textarea" :rows="3"
                placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer" v-loading="samplingDialogLoading" element-loading-text=" " element-loading-spinner=" ">
        <el-button @click="cancelSamplingReceive">取消</el-button>
        <el-button type="primary" @click="confirmSamplingReceive">保存</el-button>
      </div>
    </hite-dialog>
    <hite-dialog class="common-dialog" title="Trap接收设置" :visible.sync="trapReceiveDialogVisible" width="800px">
      <div class="dialog-wrapper" v-loading="trapReceiveDialogLoading">
        <hite-form :model="trapReceiveForm" :rules="trapReceiveFormRules" label-position="right" label-width="100px" ref="trapReceiveForm" class="dialog-form">
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="接收状态" prop="enable" key="enable">
                <hite-switch
                  v-model="trapReceiveForm.enable"
                  active-color="#13ce66"
                  inactive-color="#ff4949">
                </hite-switch>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="保存时间" prop="validity" key="validity">
                <!-- <el-input-number v-model="trapReceiveForm.validity" :min="7" :max="300" controls-position="right"></el-input-number> -->
                <hite-select v-model="trapReceiveForm.validity" enum="monitor_trap_validity"></hite-select>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-form-item label="侦听端口" prop="port" key="port">
              <hite-select v-model="trapReceiveForm.port" :options="trapReceivePortOpts" allow-create filterable default-first-option multiple placeholder="请选择"></hite-select>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="管理IP" prop="ip" key="ip">
              <hite-ip-range v-model="trapReceiveForm.ip" :multiple="true"></hite-ip-range>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="描述" prop="description">
              <hite-input v-model="trapReceiveForm.description" maxlength="255" type="textarea" :rows="3"
                placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer" v-loading="trapReceiveDialogLoading" element-loading-text=" " element-loading-spinner=" ">
        <el-button @click="cancelTrapReceive">取消</el-button>
        <el-button type="primary" @click="confirmTrapReceive">保存</el-button>
      </div>
    </hite-dialog>
    <hite-dialog class="common-dialog" title="Syslog接收设置" :visible.sync="syslogReceiveDialogVisible" width="900px">
      <div class="dialog-wrapper" v-loading="syslogReceiveDialogLoading">
        <hite-form
          :model="syslogReceiveForm"
          :rules="syslogReceiveFormRules"
          label-position="right"
          label-width="100px"
          ref="syslogReceiveForm"
          class="dialog-form"
        >
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="接收状态" prop="enable">
                <hite-switch
                  v-model="syslogReceiveForm.enable"
                  active-color="#13ce66"
                  inactive-color="#ff4949"
                >
                </hite-switch>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="保存时间(天)" prop="validity">
                <!-- <el-input-number
                  v-model="syslogReceiveForm.validity"
                  :min="7"
                  :max="300"
                  controls-position="right"
                ></el-input-number> -->
                <hite-radio-group v-model="syslogReceiveForm.validity" class="radio-group-validity" enum="monitor_syslog_validity" />
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-form-item label="端口" prop="port">
              <hite-select
                v-model="syslogReceiveForm.port"
                :options="syslogReceivePortOpts"
                allow-create
                filterable
                default-first-option
                multiple
                placeholder="请选择"
              ></hite-select>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="管理IP" prop="ip">
              <hite-ip-range v-model="syslogReceiveForm.ip" :multiple="true"></hite-ip-range>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="等级" prop="level">
              <el-checkbox
                v-model="allLevel"
                label="全选"
                @change="chooseAll('level')"
                :indeterminate="
                  syslogReceiveForm.level.length > 0 &&
                  syslogReceiveForm.level.length < levelOptions.length
                "
              ></el-checkbox>
              <el-checkbox-group v-model="syslogReceiveForm.level" @change="checkLevel">
                <el-row>
                  <el-col
                    :span="6"
                    v-for="(item, index) in levelOptions"
                    :key="item"
                  >
                    <el-checkbox :label="index.toString()"
                      >{{ item }}
                    </el-checkbox>
                  </el-col>
                </el-row>
              </el-checkbox-group>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="类型" prop="type">
              <el-checkbox
                v-model="allType"
                label="全选"
                @change="chooseAll('type')"
                :indeterminate="
                  syslogReceiveForm.type.length > 0 && syslogReceiveForm.type.length < typeOptions.length
                "
              ></el-checkbox>
              <el-checkbox-group v-model="syslogReceiveForm.type" @change="checkType">
                <el-row>
                  <el-col
                    :span="6"
                    v-for="(item, index) in typeOptions"
                    :key="item"
                  >
                    <el-checkbox :label="index.toString()">{{
                      item
                    }}</el-checkbox>
                  </el-col>
                </el-row>
              </el-checkbox-group>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="筛选条件" prop="conditions">
              <conditionTableVue
                @change="changeCondition"
                :data="syslogReceiveForm.conditions"
              />
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="描述" prop="description">
              <hite-input v-model="syslogReceiveForm.description" maxlength="255" type="textarea" :rows="3"
                placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer" v-loading="syslogReceiveDialogLoading" element-loading-text=" " element-loading-spinner=" ">
        <el-button @click="cancelSyslogReceive">取消</el-button>
        <el-button type="primary" @click="confirmSyslogReceive">保存</el-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>
