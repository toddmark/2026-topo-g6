<template>
  <div v-if="formInstance != null" style="display: contents;">
    <view-pad v-for="(element, index) in formInstance.elements" :key="'form_ele' + index" style="margin-bottom: 5px;" v-model="currentValue" :mode="mode" :element="element" :form="formInstance" :temp="temp" :ref="element.name" :readonly="readonly">
    </view-pad>
  </div>
</template>

<script src="./body.js">
</script>
