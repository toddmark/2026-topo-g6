<template>
  <div class="container communication-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="left-flexible-wrapper">
          <ul class="hite-ul">
            <li v-for="item in communicationList" :class="['usual-li', {active: (item.id === currId)}]" :key="item.id" :data-did="item.id" @click="comClick(item, $event)">{{ item.name }}</li>
          </ul>
        </div>
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <div class="btns-wrapper">
          <hite-button v-if="mode == 'edit'" @click="exitEditing" key="exitEditing">返回</hite-button>
          <hite-button v-if="mode == 'review' && $hasPermission('notice:channel:edit')" @click="editCom" key="editCom">编辑</hite-button>
          <hite-button v-if="mode == 'edit'" :disabled="!unsave" @click="saveCom" key="saveCom">保存</hite-button>
          <hite-button
            v-if="ifWeChatBot"
            permission="notice:channel:test"
            :loading="testing"
            @click="testWeChat"
            key="wechatTest"
            >测试</hite-button
          >
          <hite-button
            v-else-if="!ifDesktop"
            permission="notice:channel:test"
            @click="openTestCom"
            key="openTestCom"
            >测试</hite-button
          >
        </div>
        <section class="right-flexible-wrapper">
          <hite-form :model="form" :rules="rules" label-position="right" label-width="140px" ref="form" class="content-form">
            <input type="hidden" v-model="form.id"/>
            <hite-collapse>
              <hite-collapse-item title="基本信息" name="1">
                <main class="content">
                  <el-row>
                    <el-col :span="12">
                      <el-row>
                        <hite-form-item label="通道名称" prop="name">
                          <hite-input v-model="form.name" readonly></hite-input>
                        </hite-form-item>
                      </el-row>
                    </el-col>
                    <el-col :span="12">
                      <el-row>
                        <hite-form-item label="通道状态" prop="status">
                          <!-- <hite-enum :value="form.status" enum="system_channel_status"></hite-enum> -->
                          <hite-switch
                            v-model="form.status"
                            active-value="1"
                            inactive-value="2"
                            active-text="启用"
                            inactive-text="停用"
                            :disabled="ifDesktop || mode == 'review'"
                          >
                          </hite-switch>
                        </hite-form-item>
                      </el-row>
                    </el-col>
                  </el-row>
                  <el-row v-if="!ifDesktop">
                    <el-col :span="12">
                      <el-row>
                        <hite-form-item label="保留时长" prop="timeout">
                          <hite-select  v-model="form.timeout" enum="notice_timeout" :disabled="mode == 'review'"></hite-select>
                        </hite-form-item>
                      </el-row>
                    </el-col>
                    <el-col :span="12">
                      <el-row>
                        <hite-form-item label="重试次数" prop="retries">
                          <el-input-number v-model="form.retries" :min="0" :max="10" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                        </hite-form-item>
                      </el-row>
                    </el-col>
                  </el-row>
                  <el-row>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" :readonly="mode == 'review'"></hite-input>
                    </hite-form-item>
                  </el-row>
                  <el-row v-if="ifDesktop">
                    <hite-form-item label="告警声音" prop="description">
                      <div class="audition">
                        <span class="btn" @click="handleAlarmAuditionClick">试听</span>
                        <audio ref="alarmAuditionAudio" :loop="false" src="/static/media/alarm-baritone.mp3" preload="auto" />
                      </div>
                    </hite-form-item>
                  </el-row>
                  <el-row v-if="ifDesktop">
                    <hite-form-item label="报表声音" prop="description">
                      <div class="audition">
                        <span class="btn" @click="handleReportAuditionClick">试听</span>
                        <audio ref="reportAuditionAudio" :loop="false" src="/static/media/ding.mp3" preload="auto" />
                      </div>
                    </hite-form-item>
                  </el-row>
                </main>
              </hite-collapse-item>
              <hite-collapse-item title="参数信息" name="2" v-if="form.property && form.property.length > 0">
                <main class="content">
                    <el-row>
                      <el-col :span="12" v-for="(item, index) in form.property" :key="item.name">
                        <hite-form-item :label="item.label" :prop="'property.'+index+'.value'">
                          <template v-if="item.type === 'switch'">
                            <hite-switch
                              v-model="item.value"
                              :disabled="mode == 'review'"
                              :active-value="true"
                              :inactive-value="false"
                              active-text="启用"
                              inactive-text="停用"
                            ></hite-switch>
                          </template>
                          <template v-else>
                            <hite-input-password
                              v-if="item.hidden"
                              v-model="item.value"
                              :maxlength="255"
                              :readonly="mode == 'review'"
                            ></hite-input-password>
                            <hite-input
                              v-else
                              v-model="item.value"
                              :maxlength="255"
                              :readonly="mode == 'review'"
                            ></hite-input>
                          </template>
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
    <hite-dialog title="测试" :visible.sync="dialogTestVisible" width="560px" height="336px" @close="dialogTestVisible = false">
      <div class="dialog-wrapper">
        <hite-form :model="testForm" :rules="testRules" label-position="right" label-width="80px" ref="testForm" class="dialog-form">
          <input type="hidden" v-model="testForm.code"/>
          <hite-row>
            <hite-form-item label="账号" prop="receiver">
              <hite-input v-model="testForm.receiver" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="标题" prop="title">
              <el-input v-model="testForm.title" placeholder="请输入"></el-input>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="发送内容" prop="content">
              <hite-input type="textarea" :rows="3" v-model="testForm.content" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogTestVisible = false">取消</hite-button>
        <hite-button @click="testCom">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .communication-container {
    .btns-wrapper {
      margin-bottom: 12px;
    }
    .audition {
      color: #39ADFF;
      display: flex;
      height: 32px;
      align-items: center;
      .btn {
        cursor: pointer;
      }
    }
  }
</style>
