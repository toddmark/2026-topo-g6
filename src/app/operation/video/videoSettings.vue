<template>
  <div class="container videoSettings-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button v-if="mode == 'edit'" @click="exitEditing" key="exitEditing">返回</hite-button>
        <hite-button v-if="mode == 'review'" @click="editCom" key="editCom">编辑</hite-button>
        <hite-button v-if="mode == 'edit'" :disabled="!unsave" @click="saveCom" key="saveCom">保存</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="180px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="视频帧率" prop="frameRate">
                      <span slot="label" class="form-item-label">
                        <label>视频帧率</label>
                        <el-tooltip effect="dark" :content="tooltipData.frameRate" v-if="tooltipData.frameRate" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.frameRate" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="检测帧数" prop="inspectFrameNum">
                      <span slot="label" class="form-item-label">
                        <label>检测帧数</label>
                        <el-tooltip effect="dark" :content="tooltipData.inspectFrameNum" v-if="tooltipData.inspectFrameNum" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.inspectFrameNum" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="图像尺寸宽" prop="frameWidth">
                      <span slot="label" class="form-item-label">
                        <label>图像尺寸宽</label>
                        <el-tooltip effect="dark" :content="tooltipData.frameWidth" v-if="tooltipData.frameWidth" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.frameWidth" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="检测间隔帧数" prop="frameStepLength">
                      <span slot="label" class="form-item-label">
                        <label>检测间隔帧数</label>
                        <el-tooltip effect="dark" :content="tooltipData.frameStepLength" v-if="tooltipData.frameStepLength" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.frameStepLength" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="图像尺寸高" prop="frameHeight">
                      <span slot="label" class="form-item-label">
                        <label>图像尺寸高</label>
                        <el-tooltip effect="dark" :content="tooltipData.frameHeight" v-if="tooltipData.frameHeight" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.frameHeight" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="参数设置" name="2">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="信号丢失阈值" prop="signalThreshold">
                      <span slot="label" class="form-item-label">
                        <label>信号丢失阈值</label>
                        <el-tooltip effect="dark" :content="tooltipData.signalThreshold" v-if="tooltipData.signalThreshold" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.signalThreshold" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="画面遮挡阈值" prop="blockThreshold">
                      <span slot="label" class="form-item-label">
                        <label>画面遮挡阈值</label>
                        <el-tooltip effect="dark" :content="tooltipData.blockThreshold" v-if="tooltipData.blockThreshold" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.blockThreshold" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="画面遮挡检测阈值" prop="blockInspectThreshold">
                      <span slot="label" class="form-item-label">
                        <label>画面遮挡检测阈值</label>
                        <el-tooltip effect="dark" :content="tooltipData.blockInspectThreshold" v-if="tooltipData.blockInspectThreshold" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.blockInspectThreshold" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="亮度异常阈值上限" prop="brightnessThresholdHigh">
                      <span slot="label" class="form-item-label">
                        <label>亮度异常阈值上限</label>
                        <el-tooltip effect="dark" :content="tooltipData.brightnessThresholdHigh" v-if="tooltipData.brightnessThresholdHigh" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.brightnessThresholdHigh" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="亮度异常阈值下限" prop="brightnessThresholdLow">
                      <span slot="label" class="form-item-label">
                        <label>亮度异常阈值下限</label>
                        <el-tooltip effect="dark" :content="tooltipData.brightnessThresholdLow" v-if="tooltipData.brightnessThresholdLow" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.brightnessThresholdLow" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="雪花噪点阈值" prop="snowNoiseThreshold">
                      <span slot="label" class="form-item-label">
                        <label>雪花噪点阈值</label>
                        <el-tooltip effect="dark" :content="tooltipData.snowNoiseThreshold" v-if="tooltipData.snowNoiseThreshold" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.snowNoiseThreshold" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="雪花噪点检测高斯值" prop="snowNoiseKsize">
                      <span slot="label" class="form-item-label">
                        <label>雪花噪点检测高斯值</label>
                        <el-tooltip effect="dark" :content="tooltipData.snowNoiseKsize" v-if="tooltipData.snowNoiseKsize" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.snowNoiseKsize" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="图像模糊阈值" prop="sharpnessThreshold">
                      <span slot="label" class="form-item-label">
                        <label>图像模糊阈值</label>
                        <el-tooltip effect="dark" :content="tooltipData.sharpnessThreshold" v-if="tooltipData.sharpnessThreshold" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.sharpnessThreshold" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="图像模糊检测模型" prop="sharpnessModel">
                      <span slot="label" class="form-item-label">
                        <label>图像模糊检测模型</label>
                        <el-tooltip effect="dark" :content="tooltipData.sharpnessModel" v-if="tooltipData.sharpnessModel" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.sharpnessModel" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="条纹噪声阈值" prop="lineNoiseThreshold">
                      <span slot="label" class="form-item-label">
                        <label>条纹噪声阈值</label>
                        <el-tooltip effect="dark" :content="tooltipData.lineNoiseThreshold" v-if="tooltipData.lineNoiseThreshold" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.lineNoiseThreshold" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="条纹噪声检测亮度阈值" prop="lineNoiseDetect">
                      <span slot="label" class="form-item-label">
                        <label>条纹噪声检测亮度阈值</label>
                        <el-tooltip effect="dark" :content="tooltipData.lineNoiseDetect" v-if="tooltipData.lineNoiseDetect" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.lineNoiseDetect" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="画面冻结阈值" prop="viewFreezeThreshold">
                      <span slot="label" class="form-item-label">
                        <label>画面冻结阈值</label>
                        <el-tooltip effect="dark" :content="tooltipData.viewFreezeThreshold" v-if="tooltipData.viewFreezeThreshold" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.viewFreezeThreshold" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="画面冻结检测冻结像素" prop="viewFreezeDetect">
                      <span slot="label" class="form-item-label">
                        <label>画面冻结检测冻结像素</label>
                        <el-tooltip effect="dark" :content="tooltipData.viewFreezeDetect" v-if="tooltipData.viewFreezeDetect" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.viewFreezeDetect" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <!-- <el-row>
                  <el-col :span="12">
                    <hite-form-item label="画面抖动阈值" prop="jitterThreshold">
                      <el-input-number v-model="form.jitterThreshold" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  
                </el-row> -->
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="画面抖动检测X轴位移" prop="jitterDetectX">
                      <span slot="label" class="form-item-label">
                        <label>画面抖动检测X轴位移</label>
                        <el-tooltip effect="dark" :content="tooltipData.jitterDetectX" v-if="tooltipData.jitterDetectX" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.jitterDetectX" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <!-- <el-col :span="12">
                    <hite-form-item label="位移偏差检测X轴位移" prop="cameraMoveDetectX">
                      <el-input-number v-model="form.cameraMoveDetectX" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col> -->
                <!-- </el-row>
                <el-row> -->
                  <el-col :span="12">
                    <hite-form-item label="画面抖动检测Y轴位移" prop="jitterDetectY">
                      <span slot="label" class="form-item-label">
                        <label>画面抖动检测Y轴位移</label>
                        <el-tooltip effect="dark" :content="tooltipData.jitterDetectY" v-if="tooltipData.jitterDetectY" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.jitterDetectY" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <!-- <el-col :span="12">
                    <hite-form-item label="位移偏差检测Y轴位移" prop="cameraMoveDetectY">
                      <el-input-number v-model="form.cameraMoveDetectY" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col> -->
                </el-row>
                
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="位移偏差阈值" prop="cameraMoveThreshold">
                      <span slot="label" class="form-item-label">
                        <label>位移偏差阈值</label>
                        <el-tooltip effect="dark" :content="tooltipData.cameraMoveThreshold" v-if="tooltipData.cameraMoveThreshold" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.cameraMoveThreshold" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="色度异常检测阈值" prop="colorThreshold">
                      <span slot="label" class="form-item-label">
                        <label>色度异常检测阈值</label>
                        <el-tooltip effect="dark" :content="tooltipData.colorThreshold" v-if="tooltipData.colorThreshold" placement="top-start">
                          <i class="iconfont label-tip">&#xe6b1;</i>
                        </el-tooltip>
                      </span>
                      <el-input-number v-model="form.colorThreshold" :min="0" :max="1000000000000000" controls-position="right" :disabled="mode == 'review'"></el-input-number>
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
</template>

<script src="./videoSettings.js">
</script>

<style lang="scss" scoped>
  .videoSettings-container {
    .btns-wrapper {
      margin-bottom: 12px;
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
  }
</style>
