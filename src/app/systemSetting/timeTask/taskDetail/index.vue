<template>
  <div class="container task-detail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button v-if="ifDetailMode()" permission="sso:timeTask:edit" @click="edit">编辑</hite-button>
        <hite-button v-if="ifEditMode() || ifAddMode()" @click="save"
          :disabled="JSON.stringify(form) === initialData">保存</hite-button>
        <hite-button v-if="ifEditMode()" @click="addNewOne">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="100px" ref="form"
          class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="label">
                      <hite-input v-model="form.label" placeholder="请输入" :maxlength="20"
                        :disabled="ifDetailMode()"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <!-- <hite-col :span="12">
                    <hite-form-item label="分类">
                      <hite-input
                        v-model="form.type"
                        :disabled="ifDetailMode()"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col> -->

                  <hite-col :span="12">
                    <hite-form-item label="任务状态" key="status">
                      <el-switch :disabled="ifDetailMode()" v-model="form.status" :active-value="1"
                        :inactive-value="0"></el-switch>

                      <span v-if="!form.status" class="red-column">停用</span>
                      <span v-else-if="form.status" class="green-column">启用</span>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="12">
                    <hite-form-item label="采集器" key="samplingId">
                      <sampling-select :disabled="ifDetailMode()" v-model="form.samplingAppId"></sampling-select>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" placeholder="请输入"
                        :disabled="ifDetailMode()"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="周期信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="周期" prop="cron">
                      <hite-input v-model="form.cron" @blur="checkCron" />
                    </hite-form-item>
                  </hite-col>
                  <hite-col v-if="ifEditMode() || ifAddMode()" :span="3">
                    <hite-button @click="cronDialog = true">设置</hite-button>
                  </hite-col>
                  <!-- <hite-col :span="3">
                    <hite-button>快速选择</hite-button>
                  </hite-col> -->
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="动作信息" name="3">
              <main class="content">
                <hite-row>
                  <hite-col>
                    <hite-form-item label="动作" prop="actionList">
                      <div v-if="!ifDetailMode()" class="btns">
                        <el-button type="text" @click="addAction">新增</el-button>
                        <el-button @click="batchDeleteAction" type="text">删除</el-button>
                      </div>
                      <hite-static-table ref="actionListTable" :searchBar="false" v-model="form.actionList"
                        :config="actionsTableConfig">
                        <template v-slot:row="data">
                          <div v-if="data.column.name === 'param'">
                            <span v-if="data.row.type === 'tool'">
                              {{ data.row.param }}
                            </span>
                            <span v-if="data.row.type === 'delay'">等待{{ data.row.waitInSecond }}秒</span>
                          </div>
                        </template>
                      </hite-static-table>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="动作" :visible.sync="dialogActionVisible" width="1000px" height="80%"
      @close="dialogActionVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-form :model="dialogForm" :rules="actionRules" label-position="right" label-width="100px"
            ref="actionForm">
            <hite-collapse>
              <hite-collapse-item title="基本信息" name="1">
                <hite-row class="time-task-detail-dialog-content">
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="label">
                      <hite-input v-model="dialogForm.label" />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="类型" prop="type">
                      <hite-select v-model="dialogForm.type" enum="task_action_type"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                    <hite-form-item label="工具类型" prop="subType">
                      <hite-select v-model="dialogForm.subType" enum="task_action_sub_type"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </hite-collapse-item>
              <hite-collapse-item title="参数信息" name="2">
                <hite-row class="time-task-detail-dialog-content">
                  <hite-row :span="24" :gutter="20" style="margin-right: 25px">
                    <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                      <hite-form-item label="IP地址" prop="param.ipAddress" key="ipAddress">
                        <ip-picker v-model="dialogForm.param.ipAddress" :meta="'database'"
                          :readonlys="[false, false, false, false]"
                          @selection-change="handleIpAddressChange"
                          />
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                      <hite-form-item label="端口" prop="param.port" key="port">
                        <el-input-number v-model="dialogForm.param.port" :min="1" :max="999999" :controls="false"
                          placeholder="请输入" style="width: 100%" />
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                      <hite-form-item label="用户名" prop="param.username" key="username">
                        <hite-input v-model="dialogForm.param.username" placeholder="请输入" :maxlength="50"></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                      <hite-form-item label="密码" prop="param.password" key="password">
                        <hite-input-password v-model="dialogForm.param.password" type="password" placeholder="请输入"
                          :maxlength="255"></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                      <hite-form-item label="数据库" prop="param.database" key="database">
                        <hite-input v-model="dialogForm.param.database" placeholder="请输入" maxlength="50" />
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-if="dialogForm.type === 'tool'" :span="12">
                      <hite-form-item label="数据库类型" prop="param.resource" key="resource">
                        <hite-select v-model="dialogForm.param.resource" enum="credential_jdbc_type"
                          :first="true"></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-if="dialogForm.type === 'delay'" :span="12">
                      <hite-form-item label="等待时间(秒)" key="waitInSecond" prop="notEmpty">
                        <hite-input-number :min="0" controls-position="right"
                          v-model="dialogForm.waitInSecond" :max="86400"></hite-input-number>
                      </hite-form-item>
                    </hite-col>

                    <hite-col v-if="dialogForm.type === 'tool'" :span="24">
                      <hite-form-item label="sql" key="sql" prop="param.sql">
                        <hite-input type="textarea" v-model="dialogForm.param.sql"></hite-input>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                </hite-row>
              </hite-collapse-item>
            </hite-collapse>
          </hite-form>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogActionVisible = false">取消</hite-button>
        <hite-button @click="confirmDialogAction">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="cron表达式" :visible.sync="cronDialog">
      <vcrontab @hide="cronDialog = false" @fill="changeCron" :expression="form.cron" class="cron-tab"></vcrontab>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
import { h } from 'vue';

</script>

<style lang="scss" scoped>
.task-detail-container {
  .time {
    display: flex;
    justify-content: flex-start;
    align-items: center;

    .time-picker {
      flex: 1;
    }

    ::v-deep {
      .el-input__prefix {
        line-height: 32px;
      }
    }

    .separator {
      color: var(--basic-font-color);
      padding-left: 2px;
      padding-right: 2px;
    }
  }
}

.btns {
  padding: 3px 12px;
  font-size: 0;
}
</style>

<style lang="scss">
.time-task-detail-dialog-content {
  padding-top: 15px;
}
</style>
