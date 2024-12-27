import MessageBox from "@/components/packages/message-box/index.js";

export default {
  MessageBox(self, type = 'success', msg = '') {
    const h = self.$createElement;
    let color = type === 'success' ? '#63b44d' : '#f63f3e';
    let text = type === 'success' ? '成功' : '失败';
    MessageBox({
      title: "执行结果",
      message: h("p", { class: "device-refresh-result" }, [
        h("i", {
          class: "iconfont",
          style:
            "color: #147BF4; font-size: 24px;position: relative; top: 10px;",
          domProps: { innerHTML: "&#xe696;" },
        }),
        h(
          "span",
          {
            style:
              "color: var(--basic-font-color); font-size: 14px; font-weight: 400; margin-left: 10px;",
          },
          "设备刷新"
        ),
        h(
          "span",
          {
            style: `color: ${color}; font-size: 14px; font-weight: 400;`,
          },
          text
        ),
        h("br"),
        h(
          "span",
          {
            style:
              "color: var(--basic-font-color); font-size: 14px; font-weight: 400; margin-left: 34px;width: 300px; display: inline-block;",
          },
          msg
        ),
      ]),
      dangerouslyUseHTMLString: true,
      customClass: "hite-error-box",
      showCancelButton: false,
      confirmButtonText: "确定",
    })
      .then(() => {
        return { action: "confirm" };
      })
      .catch((res) => {
        console.info("msg cancel", res);
        return { action: "cancel" };
      });
  }
}
