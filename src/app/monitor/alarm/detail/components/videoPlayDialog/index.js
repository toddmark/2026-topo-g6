import flvjs from "flv.js";
import server from "@/api/server.js";

export default {
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    code: {},
  },
  data() {
    return {
      flvPlayer: null,
      url: `${server.getServer().monitor}/api/v1/monitor/video/${this.code}`,
    };
  },
  mounted() {
    setTimeout(() => {
      this.initFlvPlayer();
    }, 0);
  },
  beforeDestroy() {
    this.destoryPlayer();
  },
  methods: {
    close() {
      this.$emit("close");
    },
    initFlvPlayer() {
      if (flvjs.isSupported()) {
        const videoElement = this.$refs.videoElement;

        this.flvPlayer = flvjs.createPlayer(
          {
            type: "flv",
            // url: "/static/media/oceans.mp4",
            url: this.url,
          },
          {
            headers: { token: this.$store.getters.token },
          }
        );

        this.flvPlayer.attachMediaElement(videoElement);
        this.flvPlayer.load();
        this.flvPlayer.play();
      }
    },
    destoryPlayer() {
      if (this.flvPlayer) {
        this.flvPlayer.pause();
        this.flvPlayer.unload();
        this.flvPlayer.detachMediaElement();
        this.flvPlayer.destroy();
        this.flvPlayer = null;
      }
    },
  },
};
