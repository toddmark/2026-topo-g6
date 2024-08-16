<template>
  <div class="container video-rule-detail">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button v-if="ifDetailMode && form.status !== 2 && form.flag === '1'" key="edit" @click="goEdit"
          permission="video:rule:edit"
          >编辑</hite-button
        >
        <hite-button v-if="ifAddMode || ifEditMode" key="save" :disabled="!unsave" @click="save"
          >保存</hite-button
        >
        <hite-button v-if="ifEditMode || ifDetailMode" key="add" @click="goAdd"
          permission="video:rule:add"
          >新增</hite-button
        >
      </div>
      <section class="main-content">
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
                  <hite-col :span="12">
                    <hite-form-item label="规则名称" prop="ruleName">
                      <hite-input
                        v-model="form.ruleName"
                        placeholder="请输入"
                        maxlength="50"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记" prop="flag">
                      <hite-select
                        v-model="form.flag"
                        enum="system_flag"
                        disabled
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="描述" prop="description">
                    <hite-input
                      v-model="form.description"
                      type="textarea"
                      :rows="3"
                      placeholder="请输入"
                      maxlength="255"
                    />
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="规则条件" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源范围" prop="resourceConf.resourceType">
                      <hite-radio-group
                        v-model="form.resourceConf.resourceType"
                        enum="video_rule_resource_type"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24" class="category-list">
                    <hite-form-item label="诊断策略" prop="inspectStrategy" style="display: inline-block;">
                      <hite-checkbox-group v-model="form.inspectStrategy">
                        <hite-checkbox v-for="item in $store.getters.dictionaryInfo['video_inspect_strategy'].options.filter(option => option.value !== 'unknown')"
                           :label="item.value" :key="item.id">
                           {{ item.label }}
                        </hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                    <el-form :disabled="false" style="display: inline-block;">
                      <el-tooltip effect="dark" content="高级设置" placement="top-start">
                        <hite-button style="margin-left:8px; color: #39ADFF;" size="mini" type="text" icon="setting"
                          class="table-action-button" @click="openSettings" :disabled="!form.inspectStrategy || form.inspectStrategy.length === 0"
                          >
                        </hite-button>
                      </el-tooltip>
                    </el-form>
                  </hite-col>
                </hite-row>
                <template v-if="form.resourceConf.resourceType === 'custom'">
                  <hite-row>
                    <hite-form-item label="资源名称" prop="resourceConf.resourceIdList">
                      <resource-picker
                        v-model="form.resourceConf.resourceIdList"
                        :multiple="true"
                        meta="webcam"
                        :readonly="ifDetailMode"
                      ></resource-picker>
                    </hite-form-item>
                  </hite-row>
                  <hite-row>
                    <hite-form-item label="管理IP" prop="resourceConf.ipList">
                      <hite-ip-range
                        v-model="form.resourceConf.ipList"
                        :multiple="true"
                        :disabled="ifDetailMode"
                      ></hite-ip-range>
                    </hite-form-item>
                  </hite-row>
                </template>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="报告样式" name="3">
              <main class="content">
                <hite-row>
                  <hite-form-item label="标题">
                      <hite-input
                        v-model="form.styleConfig[0].value"
                        maxlength="20"
                      />
                  </hite-form-item>
                </hite-row>

                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="单位">
                      <div style="display: flex">
                        <hite-checkbox
                          style="margin-right: 5px"
                          v-model="form.styleConfig[1].enable"
                        />
                        <hite-input
                          style="flex-grow: 1"
                          v-if="form.styleConfig[1].enable"
                          v-model="form.styleConfig[1].value"
                          maxlength="25"
                        />
                        <hite-input
                          style="flex-grow: 1"
                          v-else
                          readonly
                          value="不显示"
                        />
                      </div>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="水印">
                      <div style="display: flex">
                        <hite-checkbox
                          style="margin-right: 5px"
                          v-model="form.styleConfig[2].enable"
                        />
                        <hite-input
                          style="flex-grow: 1"
                          v-if="form.styleConfig[2].enable"
                          v-model="form.styleConfig[2].value"
                          maxlength="20"
                        />
                        <hite-input
                          style="flex-grow: 1"
                          v-else
                          readonly
                          value="不显示"
                        />
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>

                <hite-row>
                  <hite-col :span="12">
                    <hite-row>
                      <hite-form-item label="技术支持">
                        <div style="display: flex">
                          <hite-checkbox
                            style="margin-right: 5px"
                            v-model="form.styleConfig[3].enable"
                          />
                          <hite-input
                            style="flex-grow: 1"
                            v-if="form.styleConfig[3].enable"
                            v-model="form.styleConfig[3].value"
                            maxlength="30"
                          />
                          <hite-input
                            style="flex-grow: 1"
                            v-else
                            readonly
                            value="不显示"
                          />
                        </div>
                      </hite-form-item>
                    </hite-row>
                    <hite-row>
                      <hite-form-item label="报告出品">
                        <div style="display: flex">
                          <hite-checkbox
                            style="margin-right: 5px"
                            v-model="form.styleConfig[4].enable"
                          />
                          <hite-input
                            style="flex-grow: 1"
                            v-if="form.styleConfig[4].enable"
                            v-model="form.styleConfig[4].value"
                            maxlength="30"
                          />
                          <hite-input
                            style="flex-grow: 1"
                            v-else
                            readonly
                            value="不显示"
                          />
                        </div>
                      </hite-form-item>
                    </hite-row>
                  </hite-col>
                  <hite-col :span="12" class="qrcode">
                    <hite-form-item label="二维码">
                      <div style="display: flex">
                        <hite-checkbox
                          style="margin-right: 5px"
                          v-model="form.styleConfig[5].enable"
                        />
                        <div class="avatar">
                          <img-setting
                            ref="imgSetting"
                            v-model="form.styleConfig[5].value"
                            category="video.qrcode"
                            auto-commit
                            :imgSize="24"
                            :disabled="
                              !form.styleConfig[5].enable || ifDetailMode
                            "
                          >
                            <template #blank>
                              <i class="iconfont iconfont-add">&#xe623;</i>
                            </template>
                          </img-setting>
                          <div
                            class="avatar-word"
                            v-if="
                              form.styleConfig[5].enable && !ifDetailMode
                            "
                          >
                            <span>建议大小：100x100</span>
                          </div>
                        </div>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="视频诊断设置" :visible.sync="dialogSettingsVisible" width="80%" @close="closeSettings">
      <div class="dialog-wrapper">
        <div class="container videoSettings-container">
          <section class="main-collapse-wrapper">
            <section class="main-content">
              <hite-form :model="settingsForm" :rules="settingsRules" label-position="right" label-width="180px" ref="settingsForm" class="content-form" :disabled="ifDetailMode">
                <hite-collapse>
                  <hite-collapse-item title="基本信息" name="1" v-if="showStrategyFileds.findIndex(f => ['frameRate', 'inspectFrameNum', 'frameWidth', 'frameStepLength', 'frameHeight'].includes(f)) >= 0">
                    <main class="content">
                      <el-row>
                        <el-col :span="12" v-if="showStrategyFileds.includes('frameRate')">
                          <hite-form-item label="视频帧率" prop="frameRate">
                            <span slot="label" class="form-item-label">
                              <label>视频帧率</label>
                              <el-tooltip effect="dark" :content="tooltipData.frameRate" v-if="tooltipData.frameRate" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.frameRate" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('inspectFrameNum')">
                          <hite-form-item label="检测帧数" prop="inspectFrameNum">
                            <span slot="label" class="form-item-label">
                              <label>检测帧数</label>
                              <el-tooltip effect="dark" :content="tooltipData.inspectFrameNum" v-if="tooltipData.inspectFrameNum" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.inspectFrameNum" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('frameWidth')">
                          <hite-form-item label="图像尺寸宽" prop="frameWidth">
                            <span slot="label" class="form-item-label">
                              <label>图像尺寸宽</label>
                              <el-tooltip effect="dark" :content="tooltipData.frameWidth" v-if="tooltipData.frameWidth" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.frameWidth" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('frameStepLength')">
                          <hite-form-item label="检测间隔帧数" prop="frameStepLength">
                            <span slot="label" class="form-item-label">
                              <label>检测间隔帧数</label>
                              <el-tooltip effect="dark" :content="tooltipData.frameStepLength" v-if="tooltipData.frameStepLength" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.frameStepLength" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('frameHeight')">
                          <hite-form-item label="图像尺寸高" prop="frameHeight">
                            <span slot="label" class="form-item-label">
                              <label>图像尺寸高</label>
                              <el-tooltip effect="dark" :content="tooltipData.frameHeight" v-if="tooltipData.frameHeight" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.frameHeight" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                      </el-row>
                    </main>
                  </hite-collapse-item>
                  <hite-collapse-item title="参数设置" name="2" v-if="showStrategyFileds.findIndex(f => ['signalThreshold', 'blockThreshold', 'blockInspectThreshold', 'brightnessThresholdHigh', 'brightnessThresholdLow', 'snowNoiseThreshold', 'snowNoiseKsize', 'sharpnessThreshold', 'sharpnessModel', 'lineNoiseThreshold', 'lineNoiseDetect', 'viewFreezeThreshold', 'viewFreezeDetect', 'jitterDetectX', 'jitterDetectY', 'cameraMoveThreshold', 'colorThreshold'].includes(f)) >= 0">
                    <main class="content">
                      <el-row>
                        <el-col :span="12" v-if="showStrategyFileds.includes('signalThreshold')">
                          <hite-form-item label="信号丢失阈值" prop="signalThreshold">
                            <span slot="label" class="form-item-label">
                              <label>信号丢失阈值</label>
                              <el-tooltip effect="dark" :content="tooltipData.signalThreshold" v-if="tooltipData.signalThreshold" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.signalThreshold" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('blockThreshold')">
                          <hite-form-item label="画面遮挡阈值" prop="blockThreshold">
                            <span slot="label" class="form-item-label">
                              <label>画面遮挡阈值</label>
                              <el-tooltip effect="dark" :content="tooltipData.blockThreshold" v-if="tooltipData.blockThreshold" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.blockThreshold" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('blockInspectThreshold')">
                          <hite-form-item label="画面遮挡检测阈值" prop="blockInspectThreshold">
                            <span slot="label" class="form-item-label">
                              <label>画面遮挡检测阈值</label>
                              <el-tooltip effect="dark" :content="tooltipData.blockInspectThreshold" v-if="tooltipData.blockInspectThreshold" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.blockInspectThreshold" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('brightnessThresholdHigh')">
                          <hite-form-item label="亮度异常阈值上限" prop="brightnessThresholdHigh">
                            <span slot="label" class="form-item-label">
                              <label>亮度异常阈值上限</label>
                              <el-tooltip effect="dark" :content="tooltipData.brightnessThresholdHigh" v-if="tooltipData.brightnessThresholdHigh" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.brightnessThresholdHigh" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('brightnessThresholdLow')">
                          <hite-form-item label="亮度异常阈值下限" prop="brightnessThresholdLow">
                            <span slot="label" class="form-item-label">
                              <label>亮度异常阈值下限</label>
                              <el-tooltip effect="dark" :content="tooltipData.brightnessThresholdLow" v-if="tooltipData.brightnessThresholdLow" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.brightnessThresholdLow" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('snowNoiseThreshold')">
                          <hite-form-item label="雪花噪点阈值" prop="snowNoiseThreshold">
                            <span slot="label" class="form-item-label">
                              <label>雪花噪点阈值</label>
                              <el-tooltip effect="dark" :content="tooltipData.snowNoiseThreshold" v-if="tooltipData.snowNoiseThreshold" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.snowNoiseThreshold" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('snowNoiseKsize')">
                          <hite-form-item label="雪花噪点检测高斯值" prop="snowNoiseKsize">
                            <span slot="label" class="form-item-label">
                              <label>雪花噪点检测高斯值</label>
                              <el-tooltip effect="dark" :content="tooltipData.snowNoiseKsize" v-if="tooltipData.snowNoiseKsize" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.snowNoiseKsize" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('sharpnessThreshold')">
                          <hite-form-item label="图像模糊阈值" prop="sharpnessThreshold">
                            <span slot="label" class="form-item-label">
                              <label>图像模糊阈值</label>
                              <el-tooltip effect="dark" :content="tooltipData.sharpnessThreshold" v-if="tooltipData.sharpnessThreshold" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.sharpnessThreshold" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('sharpnessModel')">
                          <hite-form-item label="图像模糊检测模型" prop="sharpnessModel">
                            <span slot="label" class="form-item-label">
                              <label>图像模糊检测模型</label>
                              <el-tooltip effect="dark" :content="tooltipData.sharpnessModel" v-if="tooltipData.sharpnessModel" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.sharpnessModel" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('lineNoiseThreshold')">
                          <hite-form-item label="条纹噪声阈值" prop="lineNoiseThreshold">
                            <span slot="label" class="form-item-label">
                              <label>条纹噪声阈值</label>
                              <el-tooltip effect="dark" :content="tooltipData.lineNoiseThreshold" v-if="tooltipData.lineNoiseThreshold" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.lineNoiseThreshold" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('lineNoiseDetect')">
                          <hite-form-item label="条纹噪声检测亮度阈值" prop="lineNoiseDetect">
                            <span slot="label" class="form-item-label">
                              <label>条纹噪声检测亮度阈值</label>
                              <el-tooltip effect="dark" :content="tooltipData.lineNoiseDetect" v-if="tooltipData.lineNoiseDetect" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.lineNoiseDetect" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('viewFreezeThreshold')">
                          <hite-form-item label="画面冻结阈值" prop="viewFreezeThreshold">
                            <span slot="label" class="form-item-label">
                              <label>画面冻结阈值</label>
                              <el-tooltip effect="dark" :content="tooltipData.viewFreezeThreshold" v-if="tooltipData.viewFreezeThreshold" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.viewFreezeThreshold" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('viewFreezeDetect')">
                          <hite-form-item label="画面冻结检测冻结像素" prop="viewFreezeDetect">
                            <span slot="label" class="form-item-label">
                              <label>画面冻结检测冻结像素</label>
                              <el-tooltip effect="dark" :content="tooltipData.viewFreezeDetect" v-if="tooltipData.viewFreezeDetect" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.viewFreezeDetect" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('jitterDetectX')">
                          <hite-form-item label="画面抖动检测X轴位移" prop="jitterDetectX">
                            <span slot="label" class="form-item-label">
                              <label>画面抖动检测X轴位移</label>
                              <el-tooltip effect="dark" :content="tooltipData.jitterDetectX" v-if="tooltipData.jitterDetectX" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.jitterDetectX" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('jitterDetectY')">
                          <hite-form-item label="画面抖动检测Y轴位移" prop="jitterDetectY">
                            <span slot="label" class="form-item-label">
                              <label>画面抖动检测Y轴位移</label>
                              <el-tooltip effect="dark" :content="tooltipData.jitterDetectY" v-if="tooltipData.jitterDetectY" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.jitterDetectY" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('cameraMoveThreshold')">
                          <hite-form-item label="位移偏差阈值" prop="cameraMoveThreshold">
                            <span slot="label" class="form-item-label">
                              <label>位移偏差阈值</label>
                              <el-tooltip effect="dark" :content="tooltipData.cameraMoveThreshold" v-if="tooltipData.cameraMoveThreshold" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.cameraMoveThreshold" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                        <el-col :span="12" v-if="showStrategyFileds.includes('colorThreshold')">
                          <hite-form-item label="色度异常检测阈值" prop="colorThreshold">
                            <span slot="label" class="form-item-label">
                              <label>色度异常检测阈值</label>
                              <el-tooltip effect="dark" :content="tooltipData.colorThreshold" v-if="tooltipData.colorThreshold" placement="top-start">
                                <i class="iconfont label-tip">&#xe6b1;</i>
                              </el-tooltip>
                            </span>
                            <el-input-number v-model="settingsForm.colorThreshold" :min="0" :max="1000000000000000" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </el-col>
                      </el-row>
                    </main>
                  </hite-collapse-item>
                </hite-collapse>
              </hite-form>
            </section>
          </section>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSettings">取消</hite-button>
        <hite-button @click="confirmSettings">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>
<script src="./detail.js"></script>
<style lang="scss" scoped>
.video-rule-detail {
  .category-list {
    ::v-deep {
      .el-checkbox__input.is-disabled + span.el-checkbox__label {
        color: var(--basic-font-color) !important;
      }

      .el-checkbox {
        cursor: default !important;
        line-height: 32px;
      }

      .el-checkbox__input {
        cursor: default !important;
      }

      .el-checkbox .el-checkbox__input.is-disabled .el-checkbox__inner {
        cursor: default !important;
      }

      .el-checkbox .el-checkbox__input.is-disabled .el-checkbox__inner::after {
        cursor: default !important;
      }

      .el-checkbox .el-checkbox__input.is-disabled + span.el-checkbox__label {
        cursor: default !important;
      }

      .hite-check-group {
        white-space: normal;
      }
    }
  }

  .qrcode {
    .avatar {
      display: flex;
    }

    .iconfont-add {
      color: #c7d0e5;
      font-size: 16px;
    }

    .avatar-word {
      font-size: 14px;
      margin-left: 8px;
      display: flex;
      color: #8c8c8c;
      line-height: 22px;
    }

    ::v-deep {
      .img-noImg {
        border-color: var(--basic-border-color);
      }
    }
  }
}
.videoSettings-container {
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
}
.form-item-label {
  > label {
    font-weight: 400;
    font-size: 14px;
    line-height: 32px;
  }
}
.label-tip {
  font-size: 18px;
  line-height: 32px;
  vertical-align: top;
  cursor: help;
}
</style>
