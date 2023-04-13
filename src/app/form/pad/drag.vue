<template>
  <el-row>
    <div @mouseenter="() => { showDelete = true; }" @mouseleave="() => { showDelete = false; }">
      <el-col :span="24">
        <component :is="drag" :value="value" :element="element" :form="form" @select="onSelect">
        </component>
      </el-col>
      <el-button type="danger" v-if="showDelete == true" size="mini" plain icon="el-icon-close" @click="onDelete"
        style="padding: 0;position: absolute;right: 10px;top:8px;z-index:100"></el-button>
    </div>
  </el-row>
</template>

<script>
import draggable from "vuedraggable";
import warehouse from "@/app/form/material/warehouse.js";

export default {
  components: {
    draggable
  },
  props: {
    element: {
      required: false,
      type: Object
    },
    form: {
      default: false
    },
    temp:{
      required: false,
    },
  },
  data() {
    return {
      showDelete: false,
      value: ""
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
    drag(){
      let config = warehouse.getConfig(this.element.type);
      return config.drag;
    }
  },
};
</script>
