<template>
  <el-row :gutter="40" style="min-height: 100px; border: 1px dashed#e5e9f2; margin-left: -4px; margin-right: -4px; padding-left: 4px; padding-right: 4px;">
    <draggable v-model="element.children" :options="designerOptions" @choose="onChoose">
      <transition-group type="transition" :name="'flip-list'" tag="div" style="min-height: 100px; background: pink;">
        <el-col v-for="(child, index) in element.children" :key="child.name" :span="element.parameters.columns==1? 24:12">
          <drag-pad v-model="value" :element="child" :form="form" @select="onSelect" @delete="()=> {onDelete(index);}">
          </drag-pad>
        </el-col>
      </transition-group>
    </draggable>
  </el-row>
</template>

<script>
import draggable from "vuedraggable";
import dragPad from "@/app/form/pad/drag.vue";
import mixins from "../mixins.js";
import dragMixins from "../dragMixins.js";

export default {
  mixins: [mixins, dragMixins],
  components: { draggable, dragPad },
  model: {
    prop: "value",
    event: ["change"],
  },
  props: {
    value: {},
    element: {
      required: false,
    },
    form: {
      required: false,
    },
  },
  data() {
    return {
    };
  },
  created() {
  },
  watch: {
  },
  methods: {
    onDelete(index){
      this.element.children.splice(index, 1);
    }
  },
  computed: {
  }
};
</script>