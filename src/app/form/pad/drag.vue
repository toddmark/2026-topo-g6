<template>
  <div class="pad-drag">
    <div class="del-icon" ref="delIcon" @click="onDelete">
      <svg-icon
        icon-class="account-del"
        class-name="del-svg"
        style="width: 16px; height: 16px;"
      />
    </div>
    <component :is="drag" :value="value" :element="element" :form="form" @select="onSelect">
    </component>
  </div>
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
      value: ""
    }
  },
  created() { 
  },
  mounted() {
    if (this.element.layout) {
      this.$refs.delIcon.style.top = '-4px'
      this.$refs.delIcon.style.transform = 'translateY(0)'
      this.$refs.delIcon.style.right = '-24px'
    }
  },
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
<style lang="scss">
  .pad-drag {
    position: relative;
    margin-bottom: 8px;
    min-height: 33px;
    .del-icon {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      right: 2px;
      z-index: 999;
      display: none;
      width: 24px;
      height: 24px;
      background: #414654;
      border-radius: 2px 2px 2px 2px;
      text-align: center;
    }
    &:hover {
      >.del-icon {
        display: block;
      }
    }
  }
</style>
