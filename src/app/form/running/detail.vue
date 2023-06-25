<template>
  <el-col v-if="formInstance != null">
    <el-col v-for="(element, index) in formInstance.elements" :key="'form_ele' + index">
      <view-pad v-model="currentValue" :mode="mode" :element="element" :form="formInstance" :temp="temp" :ref="element.name">
      </view-pad>
    </el-col>
  </el-col>
</template>

<script src="./detail.js">
</script>
