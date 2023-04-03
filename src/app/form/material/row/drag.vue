<template>
  <el-row :gutter="20" style="background: #e5e9f2; min-height: 50px;">
    <draggable v-model="element.children" :options="designerOptions" @choose="onChoose">
      <transition-group type="transition" :name="'flip-list'" tag="div" style="min-height: 50px;">
        <el-col v-for="(child, index) in element.children" :key="child.name"
          :span="element.parameters.columns==1? 24:12">
          <drag-pad v-model="value" :element="child" @select="onSelect">
          </drag-pad>
        </el-col>
      </transition-group>
    </draggable>
  </el-row>
</template>

<script>
import draggable from "vuedraggable";
import dragPad from "@/app/form/pad/drag.vue";
import mixins from "../dragMixins.js";

export default {
  mixins: [mixins],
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
    validate() {
      return new Promise((resolve, reject) => {
        let v = this.$refs.control_view;
        if (v != null && v.validate != null) {
          v.validate()
            .then((valid, info) => {
              resolve(valid);
            })
            .catch((err) => {
              reject(err);
            });
        } else {
          resolve(true);
        }
      });
    },
  },
  computed: {
    designerOptions() {
      return {
        animation: 0,
        ghostClass: "ghost",
        group: {
          name: "designer",
          put: ["warehouse", "designer"]
        }
      };
    },
  },
};
</script>