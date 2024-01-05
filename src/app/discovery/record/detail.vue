<template>
  <div class="container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goBack">返回</hite-button>
        <hite-button type="primary" @click="stop" v-if="record.status == 'processing'">终止发现</hite-button>
      </div>
      <div class="main-content">
        <hite-collapse>
          <hite-form ref="form" label-width="80px">
            <hite-collapse-item title="基本信息" name="1" v-if="record.id != null">
              <main class="content">
                <hite-row>
                  <hite-col class="col-padding" :span="12">
                    <hite-form-item label="结果名称">
                      <hite-input v-model="record.name" disabled />
                    </hite-form-item>
                  </hite-col>
                  <hite-col class="col-padding" :span="12">
                    <hite-form-item label="规则名称">
                      <hite-link :border="true" @click="record.param.visible = true">{{ record.planName }}</hite-link>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col class="col-padding" :span="12">
                    <hite-col :span="12">
                      <hite-form-item class="first-col-in-col" label="开始时间">
                        <hite-show-time v-model="record.startTime"></hite-show-time>      
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="结束时间">
                        <hite-show-time v-model="record.endTime" style="float:left"></hite-show-time>
                      </hite-form-item>
                    </hite-col>
                  </hite-col>
                  <hite-col class="col-padding" :span="12">
                    <hite-col :span="12">
                      <hite-form-item label="执行人">
                        <el-input v-model="record.operator" disabled></el-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item class="discover-progress" label="发现进度">
                        <hite-progress :stroke-width="22" :percentage="record.progress"
                          :format="format" text-color="#ffffff"></hite-progress>
                      </hite-form-item>
                    </hite-col>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="发现信息" name="2">
              <el-tabs type="card" style="height: calc(100vh - 440px);">
                <el-tab-pane label="执行结果">
                  <left-right-template :leftWidth="280" height="100%">
                    <div class="leftsideBody" slot="leftside">
                      <div class="left-flexible-wrapper" style="max-height: calc(100vh - 490px);">
                        <hite-tree class="filter-tree" :data="metaTree" :props="treeProps" :highlight-current="true"
                          :expand-on-click-node="false" node-key="metaClass" default-expand-all
                          @current-change="metaChange" ref="tree">
                        </hite-tree>
                      </div>
                    </div>
                    <div class="rightsideBody" slot="rightside">
                      <section class="right-flexible-wrapper">
                        <div class="form-wrapper" v-if="current != null">
                          <el-scrollbar>
                            <hite-main-table ref="table" v-if="tableLoaded" v-model="tableConfig" :page="page"
                              @load="loadPage" style="height: calc(100vh - 480px);">
                              <template #headers>
                                <hite-button type="primary" @click="batchImport">入库</hite-button>
                              </template>
                              <!-- <template v-slot:row="scope">
                                <el-link :underline="false" type="primary" v-if="scope.column.name == 'name'">{{ scope.row.name }}</el-link>
                                <el-link :underline="false" type="primary" v-if="scope.column.name == 'label'">{{ scope.row.label }}</el-link>
                              </template> -->
                            </hite-main-table>
                          </el-scrollbar>
                        </div>
                      </section>
                    </div>
                  </left-right-template>
                </el-tab-pane>
                <el-tab-pane label="执行日志">
                  <div style="margin-left:8px;margin-right:8px;"
                    :style="$$theme == 'dark' ? { 'background-color': '#171717' } : {}">
                    <div
                      style="height:  calc(100vh - 480px); width: 100%; margin-left:8px; margin-top:8px; overflow:auto;">
                      <span style="overflow-wrap: break-word; 
                        font-size: 14px; text-align: left; line-height: 22px;">
                        <template v-for="(message, index) in messages">
                          <span :style="$$theme == 'dark' ? { 'color': '#FFFFFF' } : {}" :key="index">{{
                            __formatTime(message.time) }}: {{ message.message }}<br /></span>
                        </template>
                      </span>
                      <div id="message_end" style="height: 1px;"></div>
                    </div>
                  </div>
                </el-tab-pane>
              </el-tabs>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
      <hite-dialog :title="'规则参数'" :visible="record.param.visible" width="1000px" height="80%">
        <div style="padding:2px 12px 2px 12px;">
          <main class="content" style="padding:12px 1px 1px 1px;">
            <plan-info :params="record.param"></plan-info>
          </main>
        </div>
        <div slot="footer" class="dialog-footer">
          <hite-button @click="record.param.visible = false">关闭</hite-button>
        </div>
      </hite-dialog>
    </div>
    <hite-beeper :id="'discovery_record_' + $route.params.id" v-if="this.record.status === 'processing'" :topics="topic"
      @beep="refresh"></hite-beeper>
    <hite-beeper :id="'discovery_timmer_' + $route.params.id" v-if="this.record.status === 'processing'" :type="'timer'"
      :timeout="1" @beep="refreshCost"></hite-beeper>
  </div>
</template>

<script src="./detail.js">
</script>

<style lang="scss" scoped>
.col-padding {
  padding-right: 40px;
}
.first-col-in-col {
  padding-right: 0 !important;
}
.main-content {
  .content {
    padding: 16px 116px 0 !important;
  }
}

::v-deep {
  .hite-form .el-form-item {
    padding-right: 0 !important;
  }
  .discover-progress {
    .el-form-item__content {
      display: flex;
      align-items: center;
      height: 32px;
      .hite-progress {
        .el-progress-bar .el-progress-bar__outer {
          height: 22px !important;
          .el-progress-bar__inner {
            height: 22px;
          }
        }
        .el-progress__text {
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 100%;
          text-align: center;
        }
      }
    }
  }
}
</style>