<template>
  <div class="hardware-list">
    <div class="hardware-row">
      <div class="hardware-item">
        <div class="hardware-icon">
          <svg-icon icon-class="temperature" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-item">
            <span class="info-title">名称：</span>
            <el-tooltip effect="dark" :content="'CPU温度探针'" placement="top-start">
              <span class="info-text">CPU温度探针</span>
            </el-tooltip>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">状态：</span>
            <span class="info-text">正常</span>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">温度：</span>
            <span class="info-text">89°C</span>
          </div>
        </div>
      </div>
      <div class="hardware-item">
        <div class="hardware-icon">
          <svg-icon icon-class="temperature" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-item">
            <span class="info-title">名称：</span>
            <el-tooltip effect="dark" :content="'机箱温度'" placement="top-start">
              <span class="info-text">机箱温度</span>
            </el-tooltip>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">状态：</span>
            <span class="info-text">正常</span>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">温度：</span>
            <span class="info-text">89°C</span>
          </div>
        </div>
      </div>
    </div>
    <div class="hardware-row">
      <div class="hardware-item">
        <div class="hardware-icon">
          <svg-icon icon-class="temperature" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-item">
            <span class="info-title">名称：</span>
            <el-tooltip effect="dark" :content="'机箱温度'" placement="top-start">
              <span class="info-text">机箱温度</span>
            </el-tooltip>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">状态：</span>
            <span class="info-text">正常</span>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">温度：</span>
            <span class="info-text">89°C</span>
          </div>
        </div>
      </div>
      <div class="hardware-item">
        <div class="hardware-icon">
          <svg-icon icon-class="temperature" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-item">
            <span class="info-title">名称：</span>
            <el-tooltip effect="dark" :content="'机箱温度'" placement="top-start">
              <span class="info-text">机箱温度</span>
            </el-tooltip>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">状态：</span>
            <span class="info-text">正常</span>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">温度：</span>
            <span class="info-text">89°C</span>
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
name: "temperature",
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