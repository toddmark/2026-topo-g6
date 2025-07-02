<template>
  <div v-if="formInstance != null" style="display: contents;">
    <view-pad v-for="(element, index) in formInstance.elements" :key="'form_ele' + index" v-model="currentValue" :mode="bodyMode" :element="element"
     :form="formInstance" :temp="temp" :ref="element.name" :readonly="readonly" @finishInitData="$emit('finishInitData')" @dirty="onDirty">
    </view-pad>
  </div>
</template>

<script src="./body.js">
</script>
