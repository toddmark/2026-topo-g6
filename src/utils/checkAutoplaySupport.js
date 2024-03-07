import store from "@/store/index.js";

// 在页面加载完成后调用检测函数
export const checkAutoplaySupport = () => {
  // 创建一个音频元素
  var audio = document.createElement("audio");

  audio.src = "/static/media/muted.mp3";

  audio.onload = function () {
    console.log("onload");
  };

  // 尝试自动播放
  audio
    .play()
    .then(function () {
      // 如果成功播放，则浏览器允许自动播放音频
      console.log("Autoplay is supported");
      store.dispatch("app/setSupportAutoplayAudio", true);
    })
    .catch(function (error) {
      // 如果播放失败，则浏览器可能阻止自动播放音频
      console.log("Autoplay is not supported:", error);
      store.dispatch("app/setSupportAutoplayAudio", false);
    });
};

window.addEventListener("load", checkAutoplaySupport);

const IF_SHOW_DETECT_AUDIO_DIALOG = "ifShownDetectAudioDialog";

export const setAudioDetectFlag = () => {
  return localStorage.setItem(IF_SHOW_DETECT_AUDIO_DIALOG, "1");
};
export const getAudioDetectFlag = () => {
  return localStorage.getItem(IF_SHOW_DETECT_AUDIO_DIALOG);
};
export const removeAudioDetectFlag = () => {
  return localStorage.removeItem(IF_SHOW_DETECT_AUDIO_DIALOG);
};
