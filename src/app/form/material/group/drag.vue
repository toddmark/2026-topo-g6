<template>
  <hite-collapse v-model="defaultExpand" class="group-drag">
    <hite-collapse-item :title="element.label" name="expand">
      <draggable v-model="element.children" v-bind="designerOptions" @choose="onChoose">
        <transition-group type="transition" :name="'flip-list'" tag="div" style="min-height: 50px; background: pink;">
          <drag-pad v-model="value" v-for="(child, index) in element.children" :key="child.name" :element="child" :form="form"  @select="onSelect" @delete="()=> {onDelete(index);}">
          </drag-pad>
        </transition-group>
      </draggable>
    </hite-collapse-item>
  </hite-collapse>
</template>

<script>
import draggable from "vuedraggable";
import dragPad from "@/app/form/pad/drag.vue";
import mixins from "../mixins.js";
import dragMixins from "../dragMixins.js";

export default {
  mixins: [mixins, dragMixins],
  components: {
      dragPad,
      draggable
  },
  props: {
      value: {},
      element: {
          required: false
      },
      form: {
          required: false,
      },
  },
  data() {
      return {
          defaultExpand: ["expand"]
      };
  },
  watch: {
  },
  methods: {
      onDelete(index) {
          this.element.children.splice(index, 1);
      }
  },
  computed: {
  }
}
</script>
<style lang="scss">
  .group-drag {
    .el-collapse-item__wrap {
      overflow: visible;
    }
  }
</style>
