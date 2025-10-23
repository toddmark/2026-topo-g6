<template>
  <div class="subnet-select-container">
    <hite-select
      class="subnet-select"
      v-model="networkAddress"
      ref="subnetSelect"
      :popper-append-to-body="false"
      @blur="handleBlur"
      @handle-change="handleChange"
    >
      <div class="keywords-container">
        <hite-input v-model="keywords" clearable placeholder="搜索子网" />
      </div>
      <el-option
        class="ip-range-subnet-select-option"
        v-for="item in finalOptions"
        :key="item.id"
        :label="item.label"
        :value="item.networkAddress"
        :disabled="item.disabled"
      >
      </el-option>
    </hite-select>
    <hite-button
      class="select-subnet-btn"
      type="primary"
      @click="toggleSelectPanel"
    >
      选择子网<i class="el-icon-arrow-down el-icon--right"></i>
    </hite-button>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.subnet-select-container {
  position: relative;
}

.keywords-container {
  margin: 0 5px 5px;
  min-width: 130px;
}

.subnet-select {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 1;
}

.select-subnet-btn {
  height: 32px;
  position: relative;
  z-index: 2;
}

.el-icon-arrow-down {
  margin-left: 2px;
  margin-right: 0;
  width: 12px;
}

::v-deep {
  .ip-range-subnet-select-option {
    width: 180px;
  }
}
</style>
