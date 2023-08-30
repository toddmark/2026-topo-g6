<template>
  <div class="hardware-list">
    <div class="hardware-row">
      <div class="hardware-item">
        <div class="hardware-icon">
          <svg-icon icon-class="fan" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-item">
            <span class="info-title">名称：</span>
            <el-tooltip effect="dark" :content="'Fan1'" placement="top-start">
              <span class="info-text">Fan1</span>
            </el-tooltip>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">状态：</span>
            <span class="info-text">正常</span>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">转速：</span>
            <span class="info-text">8000rpm</span>
          </div>
        </div>
      </div>
      <div class="hardware-item">
        <div class="hardware-icon">
          <svg-icon icon-class="fan" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-item">
            <span class="info-title">名称：</span>
            <el-tooltip effect="dark" :content="'Fan1'" placement="top-start">
              <span class="info-text">Fan1</span>
            </el-tooltip>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">状态：</span>
            <span class="info-text">正常</span>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">转速：</span>
            <span class="info-text">8000rpm</span>
          </div>
        </div>
      </div>
    </div>
    <div class="hardware-row">
      <div class="hardware-item">
        <div class="hardware-icon">
          <svg-icon icon-class="fan" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-item">
            <span class="info-title">名称：</span>
            <el-tooltip effect="dark" :content="'Fan1'" placement="top-start">
              <span class="info-text">Fan1</span>
            </el-tooltip>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">状态：</span>
            <span class="info-text">正常</span>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">转速：</span>
            <span class="info-text">8000rpm</span>
          </div>
        </div>
      </div>
      <div class="hardware-item">
        <div class="hardware-icon">
          <svg-icon icon-class="fan" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-item">
            <span class="info-title">名称：</span>
            <el-tooltip effect="dark" :content="'Fan1'" placement="top-start">
              <span class="info-text">Fan1</span>
            </el-tooltip>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">状态：</span>
            <span class="info-text">正常</span>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">转速：</span>
            <span class="info-text">8000rpm</span>
          </div>
        </div>
      </div>
    </div>
  </div>
  
</template>
<script>
import ResourceSelect from "@/app/components/resource/select/index.vue";
import ResourceMeta from "@/app/components/resourceMeta/index.vue";

export default {
name: "fan",
components: {
  ResourceSelect,
  ResourceMeta,
},
props: {
  settingData: {
    type: Object,
  },
},
data() {
  return {
    root: "",
    form: null,
    isBeeper: false,
  };
},
mounted() {
  this.init();
},
methods: {
  init() {},
  repaitTable() {},
},
};
</script>