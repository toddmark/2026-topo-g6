<template>
  <div :style="style" ref="lavContainer"></div>
</template>

<script>
/**
 *
  1. <div style="width: 300px; height: 100px">
      <hite-lottie :options="lottieOptions" />
    </div>

  2. import jsonData from "./test.json";

  3. lottieOptions: {
        jsonData,
     },
 */
import lottie from "lottie-web";

export default {
  name: "hite-lottie",
  props: {
    options: {
      type: Object,
      required: true,
    },
    height: String,
    width: String,
  },

  data() {
    return {
      style: {
        width: this.width ? `${this.width}` : "100%",
        height: this.height ? `${this.height}` : "100%",
        overflow: "hidden",
        margin: "0 auto",
      },
    };
  },

  watch: {
    options(newVal) {
      this.anim.destroy();
      this.anim = lottie.loadAnimation({
        container: this.$refs.lavContainer,
        renderer: "svg",
        loop: newVal.loop !== false,
        autoplay: newVal.autoplay !== false,
        animationData: newVal.jsonData,
        rendererSettings: newVal.rendererSettings,
      });
    },
  },

  mounted() {
    this.anim = lottie.loadAnimation({
      container: this.$refs.lavContainer,
      renderer: "svg",
      loop: this.options.loop !== false,
      autoplay: this.options.autoplay !== false,
      animationData: JSON.parse(JSON.stringify(this.options.jsonData)),
      rendererSettings: this.options.rendererSettings,
    });
    this.$emit("animCreated", this.anim);
  },
  beforeDestroy() {
    try {
      this.anim.destroy();
      this.anim = null;
    } catch (err) {
      console.log(err);
    }
  },
};
</script>
