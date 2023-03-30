<template>
  <el-col v-if="formInstance != null">
    <el-col v-for="(element, index) in formInstance.elements" :key="'form_comp' + index">
      <view-pad v-model="currentValue" :mode="mode" :element="element" :parameters="formInstance.parameters">
      </view-pad>
    </el-col>
  </el-col>
</template>

<script src="./detail.js">
</script>
