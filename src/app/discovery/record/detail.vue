<template>
  <div class="container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goBack">返回</hite-button>
        <hite-button type="primary" @click="stop" v-if="record.status == 'processing'">终止发现</hite-button>
      </div>
      <div class="main-content">
        <hite-collapse :value="['1', '2']">
          <hite-form ref="form" label-width="120px">
            <hite-collapse-item title="基本信息" name="1" v-if="record.id != null">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="结果名称">
                      <hite-input v-model="record.name" maxlength="50" placeholder="请输入" disabled />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="规则名称">
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="开始时间">
                      <hite-show-time v-model="record.startTime">
                      </hite-show-time>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="结束时间">
                      <hite-show-time v-model="record.endTime">
                      </hite-show-time>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="耗时">
                      <el-input v-model="cost" disabled></el-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="执行人">
                      <el-input v-model="record.operator" disabled></el-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="20">
                    <hite-form-item label="发现进度">
                      <el-progress :text-inside="true" :stroke-width="18" :percentage="record.progress" :format="format"
                        status="success" style="margin-top: 7px;"></el-progress>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="发现信息" name="2">
              <el-tabs type="card" style="height: 320px;">
                <el-tab-pane label="执行结果">
                  <left-right-template :leftWidth="230" height="100%">
                    <div class="leftsideBody" slot="leftside">
                      <div class="left-flexible-wrapper">
                        <hite-tree class="filter-tree" :data="metaTree" :props="treeProps" :highlight-current="true"
                          :expand-on-click-node="false" node-key="metaClass" default-expand-all @current-change="metaChange"
                          ref="tree">
                        </hite-tree>
                      </div>
                    </div>
                    <div class="rightsideBody" slot="rightside">
                      <section class="right-flexible-wrapper">
                        <div class="form-wrapper" v-if="current != null">
                          <hite-main-table ref="table"  v-if="tableLoaded" v-model="tableConfig" :page="page" @load="loadPage">
                            <template #headers>
                              <hite-button type="primary" @click="batchImport">入库</hite-button>
                            </template>
                          </hite-main-table>
                        </div>
                      </section>
                    </div>
                  </left-right-template>
                </el-tab-pane>
                <el-tab-pane label="执行日志">
                  <div style="background-color: rgba(23, 23, 23, 1); height: 290px; width: 100%; overflow:auto;">
                    <span style="overflow-wrap: break-word; color: rgba(255, 255, 255, 1);
                        font-size: 14px; font-family: PingFang SC-Regular; font-weight: NaN; 
                        text-align: left; line-height: 22px;">
                        <template v-for="(message, index) in messages">
                          <span :key="index">{{ _formatTime(message.time) }}: {{ message.message }}<br/></span>
                        </template>
                    </span>
                    <div id="message_end" style="height: 1px;"></div>
                  </div>
                </el-tab-pane>
              </el-tabs>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </div>
    <hite-beeper v-if="this.record.status === 'processing'" type="timer" :timeout="1" @beep="refreshCost"></hite-beeper>
  </div>
</template>

<script src="./detail.js">
</script>