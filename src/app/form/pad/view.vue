<template>
  <el-col v-show="!localHidden" style="min-height: 33px;">
    <el-col v-if="depth > 10" class="blank_pad">
      <div class="blank">表单嵌套深度超过10, 不予显示</div>
    </el-col>
    <el-col v-else>
      <component v-if="isGroup" :is="view" v-model="currentValue" :data="currentValue" :element="element" :form="form"
        :temp="temp" :mode="mode" :depth="depth" :in-sight="inSight" :hidden="!localHidden" :readonly="localReadonly" @focus="onFocus"
        @blur="onBlur" @change="onChange" @dirty="onDirty" ref="viewpad">
      </component>
      <component v-else-if="this.element.property == null || this.element.property == ''" :is="view"
        v-model="temp[element.name]" :data="currentValue" :element="element" :form="form" :mode="mode" :temp="temp"
        :depth="depth" :in-sight="inSight" :hidden="localHidden" :readonly="localReadonly" @focus="onFocus" @blur="onBlur" @change="onChange"
        @dirty="onDirty" ref="viewpad">
      </component>
      <component v-else :is="view" v-model="currentValue[element.property]" :data="currentValue" :element="element"
        :form="form" :temp="temp" :mode="mode" :depth="depth" :in-sight="inSight" :hidden="localHidden" :readonly="localReadonly"
        @focus="onFocus" @blur="onBlur" @change="onChange" @dirty="onDirty" ref="viewpad">
      </component>
    </el-col>
  </el-col>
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
