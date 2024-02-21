<template>
  <div class="left-right-template-container" :style="'height:' + height">
    <template-switch
      :leftWidth="leftWidth"
      :height="height"
      v-if="mode === 'switch'"
    >
      <template v-slot:leftside>
        <slot name="leftside"></slot>
      </template>
      <template v-slot:rightside>
        <slot name="rightside"></slot>
      </template>
    </template-switch>
    <template-resize
      :leftWidth="leftWidth"
      :height="height"
      v-else
      v-bind="$attrs"
      @closeLeft="closeLeft"
    >
      <template v-slot:leftside>
        <slot name="leftside"></slot>
      </template>
      <template v-slot:rightside>
        <slot name="rightside"></slot>
      </template>
    </template-resize>
  </div>
</template>

<script>
import TemplateResize from "./src/TemplateResize.vue";
import TemplateSwitch from "./src/TemplateSwitch.vue";

export default {
  name: "left-right-template",
  components: {
    TemplateResize,
    TemplateSwitch,
  },
  props: {
    leftWidth: {
      type: Number,
      default: 260,
    },
    height: {
      type: String,
      default: "100%",
    },
    mode: {
      type: String,
      default: "resize",
    },
  },
  computed: {},
  data() {
    return {
      $pageDirty: false,
    };
  },
  created() {},
  mounted() {},
  methods: {
    closeLeft() {
      this.$emit("closeLeft");
    },
  },
};
</script>
