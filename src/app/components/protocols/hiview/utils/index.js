import MessageBox from "@/components/packages/message-box/index.js";

export const failTip = (args = {}) => {
  const { options = {}, vm } = args;
  const h = vm.$createElement;

  MessageBox({
    title: "提示",
    message: h("p", { class: "message-section" }, [
      h("i", {
        class: "iconfont",
        style: "color: #147BF4; font-size: 24px;",
        domProps: { innerHTML: "&#xe696;" },
      }),
      h(
        "div",
        {
          style:
            "color: var(--basic-font-color); font-size: 14px; font-weight: 400; margin-left: 10px; max-height: 300px; overflow: auto;",
        },
        [
          "检测到您的电脑尚未安装HiView，请",
          h(
            "a",
            {
              style: { color: "#147BF4" },
              attrs: {
                href: "/static/download/HiView.zip",
                target: "_blank",
              },
            },
            "点击下载"
          ),
          "完整绿色安装包，仅支持windows系统，解压缩后执行注册脚本(import_reg.bat)！",
        ]
      ),
    ]),
    dangerouslyUseHTMLString: true,
    customClass: "hite-error-box",
    showCancelButton: false,
    width: "560px",
    ...options,
  })
    .then(() => {})
    .catch((res) => {});
};
