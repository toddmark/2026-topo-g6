<template>
  <img v-if="imgSrc" :src="imgSrc" alt="Icon" />
</template>

<script>
import { loadImage } from "./utils";

export default {
  name: "HiteImg",
  props: {
    code: {
      type: String,
      default: "",
    },
    svg2Base64: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      imgSrc: "", // 动态绑定的图片地址
    };
  },
  watch: {
    code: {
      async handler(newCode) {
        if (newCode) {
          const url = `ops/api/v1/icon/download/${newCode}`;
          this.imgSrc = url;

          if (this.svg2Base64) {
            const { imgSrc: base64 } = await loadImage({ url });
            this.imgSrc = base64;
          }
        } else {
          this.imgSrc = "";
        }
      },
      immediate: true, // 立即执行一次
    },
  },
};
</script>
