<template>
  <div class="hardware-list">
    <div class="hardware-row">
      <div class="hardware-item">
        <div class="hardware-icon">
          <svg-icon icon-class="cpu" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-item">
            <span class="info-title">名称：</span>
            <el-tooltip effect="dark" :content="'CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1'" placement="top-start">
              <span class="info-text">CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1CPU1</span>
            </el-tooltip>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">状态：</span>
            <span class="info-text">正常</span>
          </div>
        </div>
      </div>
      <div class="hardware-item">
        <div class="hardware-icon">
          <svg-icon icon-class="cpu" style="width: 100%; height: 100%;" />
        </div>
        <div class="hardware-info">
          <div class="hardware-info-item">
            <span class="info-title">名称：</span>
            <span class="info-text">CPU1</span>
          </div>
          <div class="hardware-info-item">
            <span class="info-title">状态：</span>
            <span class="info-text">正常</span>
          </div>
        </div>
      </div>
    </div>
  </div>
  
</template>
<script>

export default {
  name: "cpu",
  components: {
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