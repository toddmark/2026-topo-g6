import clipboard from "@/utils/clipboard";

export default {
  name: "HiteCopyBanner",
  props: {
    text: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      isShowingSuccess: false,
      throttleTimeout: 1500,
    };
  },
  methods: {
    handleClipboard({ event }) {
      if (this.isShowingSuccess) {
        return false;
      }

      clipboard(this.text, event)
        .then(() => {
          console.log("复制成功");
          this.isShowingSuccess = true;
          setTimeout(() => {
            this.isShowingSuccess = false;
          }, this.throttleTimeout);
        })
        .catch(() => {
          console.log("复制失败");
        });
    },
  },
};
