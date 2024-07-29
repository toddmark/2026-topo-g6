<template>
  <div class="container videoSettings-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button v-if="mode == 'edit'" @click="exitEditing" key="exitEditing">返回</hite-button>
        <hite-button v-if="mode == 'review'" @click="editCom" key="editCom">编辑</hite-button>
        <hite-button v-if="mode == 'edit'" :disabled="!unsave" @click="saveCom" key="saveCom">保存</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="160px" ref="form" class="content-form">
          <input type="hidden" v-model="form.id"/>
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="视频帧率" prop="frameRate">
                      <el-input-number v-model="form.frameRate" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="检测帧数" prop="inspectFrameNum">
                      <el-input-number v-model="form.inspectFrameNum" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="图像尺寸宽" prop="frameWidth">
                      <el-input-number v-model="form.frameWidth" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="检测间隔帧数" prop="frameStepLength">
                      <el-input-number v-model="form.frameStepLength" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="图像尺寸高" prop="frameHeight">
                      <el-input-number v-model="form.frameHeight" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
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
                      <el-input-number v-model="form.signalThreshold" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="画面遮挡阈值" prop="blockThreshold">
                      <el-input-number v-model="form.blockThreshold" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="画面遮挡检测阈值" prop="blockInspectThreshold">
                      <el-input-number v-model="form.blockInspectThreshold" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="亮度异常阈值上限" prop="brightnessThresholdHigh">
                      <el-input-number v-model="form.brightnessThresholdHigh" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="亮度异常阈值下限" prop="brightnessThresholdLow">
                      <el-input-number v-model="form.brightnessThresholdLow" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="雪花噪点阈值" prop="snowNoiseThreshold">
                      <el-input-number v-model="form.snowNoiseThreshold" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="雪花噪点检测高斯值" prop="snowNoiseKsize">
                      <el-input-number v-model="form.snowNoiseKsize" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="图像模糊阈值" prop="sharpnessThreshold">
                      <el-input-number v-model="form.sharpnessThreshold" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="图像模糊检测模型" prop="sharpnessModel">
                      <el-input-number v-model="form.sharpnessModel" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="画面抖动阈值" prop="jitterThreshold">
                      <el-input-number v-model="form.jitterThreshold" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="位移偏差阈值" prop="cameraMoveThreshold">
                      <el-input-number v-model="form.cameraMoveThreshold" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="画面抖动检测X轴位移" prop="jitterDetectX">
                      <el-input-number v-model="form.jitterDetectX" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="位移偏差检测X轴位移" prop="cameraMoveDetectX">
                      <el-input-number v-model="form.cameraMoveDetectX" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="画面抖动检测Y轴位移" prop="jitterDetectY">
                      <el-input-number v-model="form.jitterDetectY" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="位移偏差检测Y轴位移" prop="cameraMoveDetectY">
                      <el-input-number v-model="form.cameraMoveDetectY" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="画面冻结阈值" prop="viewFreezeThreshold">
                      <el-input-number v-model="form.viewFreezeThreshold" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="画面冻结检测冻结像素" prop="viewFreezeDetect">
                      <el-input-number v-model="form.viewFreezeDetect" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="条纹噪声阈值" prop="lineNoiseThreshold">
                      <el-input-number v-model="form.lineNoiseThreshold" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="条纹噪声检测亮度阈值" prop="lineNoiseDetect">
                      <el-input-number v-model="form.lineNoiseDetect" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="色度异常检测阈值" prop="colorThreshold">
                      <el-input-number v-model="form.colorThreshold" :min="0" controls-position="right" :disabled="mode == 'review'"></el-input-number>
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

<style lang="scss">
  .videoSettings-container {
    .btns-wrapper {
      margin-bottom: 12px;
    }
  }
</style>
