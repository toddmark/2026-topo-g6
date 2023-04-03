<template>
  <el-row>
    <div @mouseenter="() => { showDelete = true; }" @mouseleave="() => { showDelete = false; }">
      <el-col :span="24">
        <component :is="element.drag" :value="value" :element="element" @select="onSelect">
        </component>
      </el-col>
      <el-button type="danger" v-if="showDelete == true" size="mini" plain icon="el-icon-close" @click="onDelete"
        style="padding: 0;position: absolute;right: 10px;top:8px;z-index:100"></el-button>
    </div>
  </el-row>
</template>

<script>
import draggable from "vuedraggable";

export default {
  components: {
    draggable
  },
  props: {
    element: {
      required: false,
      type: Object
    },
    current: {
      default: false
    }
  },
  data() {
    return {
      showDelete: false,
      value: null
    }
  },
  created() { },
  methods: {
    onSelect(element) {
      this.$emit("select", element);
    },
    onDelete() {
      this.$emit("delete", this.element);
    },
  },
  watch: {
  },
  computed: {
  },
};
</script>
