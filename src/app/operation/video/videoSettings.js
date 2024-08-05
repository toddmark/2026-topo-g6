import videoSettingService from '@/api/operation/videoSettingService.js';
import { getArray } from '@/utils';

export default {
    name: "videoSettings",
    components: {
    },
    data(){
      return {
        form: {
          frameRate: null,
          inspectFrameNum: null,
          frameStepLength: null,
          frameWidth: null,
          frameHeight: null,
          signalThreshold: null,
          blockThreshold: null,
          blockInspectThreshold: null,
          brightnessThresholdLow: null,
          brightnessThresholdHigh: null,
          snowNoiseThreshold: null,
          snowNoiseKsize: null,
          sharpnessThreshold: null,
          sharpnessModel: null,
          // jitterThreshold: null,
          jitterDetectX: null,
          jitterDetectY: null,
          cameraMoveThreshold: null,
          // cameraMoveDetectX: null,
          // cameraMoveDetectY: null,
          viewFreezeThreshold: null,
          viewFreezeDetect: null,
          lineNoiseThreshold: null,
          lineNoiseDetect: null,
          colorThreshold: null
        },
        tooltipData: {
          frameRate: null,
          inspectFrameNum: null,
          frameStepLength: null,
          frameWidth: null,
          frameHeight: null,
          signalThreshold: null,
          blockThreshold: null,
          blockInspectThreshold: null,
          brightnessThresholdLow: null,
          brightnessThresholdHigh: null,
          snowNoiseThreshold: null,
          snowNoiseKsize: null,
          sharpnessThreshold: null,
          sharpnessModel: null,
          // jitterThreshold: null,
          jitterDetectX: null,
          jitterDetectY: null,
          cameraMoveThreshold: null,
          // cameraMoveDetectX: null,
          // cameraMoveDetectY: null,
          viewFreezeThreshold: null,
          viewFreezeDetect: null,
          lineNoiseThreshold: null,
          lineNoiseDetect: null,
          colorThreshold: null
        },
        rules: {
          frameRate: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          inspectFrameNum: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          frameStepLength: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          frameWidth: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          frameHeight: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          signalThreshold: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          blockThreshold: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          blockInspectThreshold: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          brightnessThresholdLow: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          brightnessThresholdHigh: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          snowNoiseThreshold: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          snowNoiseKsize: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          sharpnessThreshold: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          sharpnessModel: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          // jitterThreshold: [
          //   { required: true, message: '不能为空', trigger: 'blur' }
          // ],
          jitterDetectX: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          jitterDetectY: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          cameraMoveThreshold: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          // cameraMoveDetectX: [
          //   { required: true, message: '不能为空', trigger: 'blur' }
          // ],
          // cameraMoveDetectY: [
          //   { required: true, message: '不能为空', trigger: 'blur' }
          // ],
          viewFreezeThreshold: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          viewFreezeDetect: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          lineNoiseThreshold: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          lineNoiseDetect: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          colorThreshold: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ]
        },
        mode: 'review',
        configs: []
      }

    },
    created() {
      this.init();
    },
    methods: {
      init() {
        this.getData().then(() => {
          this.$nextTick(() => {
            this.$watchPropsChange(['form'] )
          })
        });
      },
      getData() {
        return videoSettingService.getSetting().then(res => {
          this.configs = res.data
          this.configs && this.configs.forEach(config => {
            this.form[config.name] = config.value != null? Number(config.value): null
            this.tooltipData[config.name] = config.description
          })
        })
      },
      saveCom() {
        this.$refs.form.validate((valid) => {
          if (valid) {
            const params = []
            for(const [k, v] of Object.entries(this.form)) {
              params.push({
                name: k,
                value: v
              })
            }
            this.configs.forEach(config => {
              config.value = this.form[config.name]
            })
            videoSettingService.editSetting(this.configs).then(res => {
              if(res.status === 200) {
                this.getData().then(() => {
                    this.$nextTick(() => {
                      this.unsave = false
                    })
                  })
                this.$message({
                  message: '保存成功',
                  type: 'success'
                });
              } else {
                this.$errorTip('保存失败：'+res.message);
              }
            })
          } else {
            return false;
          }
        });
      },
      editCom() {
        this.mode = 'edit'
      },
      exitEditing() {
        if (this.unsave) {
          this.$hiteConfirm('有数据未保存，要继续吗?', '提示', {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.getData().then(() => {
              this.$refs.form.clearValidate()
              this.$nextTick(() => {
                this.mode = 'review'
                this.unsave = false
              })
            })
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })   
          })
        } else {
          this.getData().then(() => {
            this.$refs.form.clearValidate()
            this.$nextTick(() => {
              this.mode = 'review'
              this.unsave = false
            })
          })
        }
      },
    },
  };
