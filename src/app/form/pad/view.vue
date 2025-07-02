<template>
  <div v-show="!localHidden" style="display: contents;">
    <div class="blank" v-if="depth > 10">表单嵌套深度超过10, 不予显示</div>
    <template v-else-if="comShow">
      <component v-if="isGroup" :is="view" v-model="currentValue" :data="currentValue" :element="element" :form="form"
        :temp="temp" :mode="mode" :depth="depth" :in-sight="inSight" :hidden="localHidden" :readonly="localReadonly" @finishInitData="$emit('finishInitData')" @focus="onFocus" @dirty="onDirty"
        @blur="onBlur" ref="viewpad">
      </component>
      <component v-else-if="this.element.property == null || this.element.property == ''" :is="view"
        v-model="temp[element.name]" :data="currentValue" :element="element" :form="form" :mode="mode" :temp="temp"
        :depth="depth" :in-sight="inSight" :hidden="localHidden" :readonly="localReadonly" @finishInitData="$emit('finishInitData')" @focus="onFocus" @blur="onBlur" @dirty="onDirty"
        ref="viewpad">
      </component>
      <component v-else :is="view" v-model="currentValue[element.property]" :data="currentValue" :element="element"
        :form="form" :temp="temp" :mode="mode" :depth="depth" :in-sight="inSight" :hidden="localHidden" :readonly="localReadonly"
        @finishInitData="$emit('finishInitData')" @focus="onFocus" @blur="onBlur" @change="onChange" @dirty="onDirty" ref="viewpad">
      </component>
    </template>
  </div>
</template>

<script src="./view.js">
</script>

<style lang="scss" scoped>
.blank {
  height: 91px;
  background: #f5f7fa;
  border: 1px solid #cfd2d6;
  border-radius: 5px;
  display: flex;
  margin-bottom: 2px;
  vertical-align: middle;
  text-align: center;
  width: 100%;
  margin: auto;
  text-shadow: 1px 1px 1px #fff;
}
</style>
