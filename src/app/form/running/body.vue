<template>
  <div v-if="formInstance != null">
    <el-col v-for="(element, index) in formInstance.elements" :key="'form_ele' + index" style="margin-bottom: 16px;">
      <view-pad v-model="currentValue" :mode="mode" :element="element" :form="formInstance" :temp="temp" :ref="element.name" :readonly="readonly">
      </view-pad>
    </el-col>
  </div>
</template>

<script src="./body.js">
</script>
