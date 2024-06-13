import html2canvas from "html2canvas";
import JsPdf from "jspdf";
import { timeoutPromise } from "@/utils/index";

const exportPdf = (params) => {
  const { canvas } = params;
  const fileName = params.fileName || "导出pdf";
  // a4纸的正常尺寸是宽592.28，高是841.89，这里针对我自己的项目将宽高调换了
  const pageWidth = 592.28;
  const pageHeight = 841.89;
  // 设置内容的宽高
  const contentWidth = canvas.width;
  const contentHeight = canvas.height;
  // 默认的偏移量
  let position = 0;
  // 设置生成图片的宽高
  const imgCanvasWidth = pageWidth;
  const imgCanvasHeight = (pageWidth / contentWidth) * contentHeight;
  let imageHeight = imgCanvasHeight;
  // 生成canvas截图，1表示生成的截图质量（0-1）
  let pageData = canvas.toDataURL("image/jpeg", 1);
  // new JsPDF接收三个参数，landscape表示横向，（默认不填是纵向），打印单位和纸张尺寸
  // let PDF = new JsPdf("landscape", "pt", "a4");
  let PDF = new JsPdf("portrait", "pt", "a4");
  // 当内容不超过a4纸一页的情况下
  if (imageHeight < pageHeight) {
    PDF.addImage(pageData, "JPEG", 20, 20, imgCanvasWidth, imgCanvasHeight);
  } else {
    // 当内容超过a4纸一页的情况下，需要增加一页
    while (imageHeight > 0) {
      PDF.addImage(
        pageData,
        "JPEG",
        20,
        position,
        imgCanvasWidth,
        imgCanvasHeight
      );
      imageHeight -= pageHeight;
      position -= pageHeight;
      // 避免添加空白页
      if (imageHeight > 0) {
        PDF.addPage();
      }
    }
  }
  // 调用save方法生成pdf文件
  PDF.save(fileName + ".pdf");
};

const exportJpg = (canvas) => {
  // 将画布内容转换为图片数据
  const imgData = canvas.toDataURL("image/png");

  // 创建一个临时的下载链接
  const link = document.createElement("a");
  link.href = imgData;
  link.download = "screenshot.png";

  // 触发点击事件以下载图片
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportResult = async ({ vm, fileName }) => {
  const element = vm.$refs.compareMonacoDiff;
  const monacoDiffDom = vm.$refs.monacoDiff.$refs.monacoDiffDom;
  const diffEditor = vm.$refs.monacoDiff.monacoDiffIns.diffEditor;

  diffEditor.getModifiedEditor().setScrollTop(0);

  await timeoutPromise({ timeout: 0 });

  // 获取原始和修改后编辑器内容的高度
  const originalEditor = diffEditor.getOriginalEditor();
  const modifiedEditor = diffEditor.getModifiedEditor();
  const maxHeight = Math.max(
    originalEditor.getContentHeight(),
    modifiedEditor.getContentHeight()
  );

  // 设置编辑器高度以适应所有内容
  monacoDiffDom.style.height = maxHeight + "px";
  monacoDiffDom.style.flex = "none";
  diffEditor.layout();

  await timeoutPromise({ timeout: 0 });

  const html2canvasOptions = {
    allowTaint: true, //允许污染
    taintTest: false, //在渲染前测试图片(没整明白有啥用)
    useCORS: true, //使用跨域(当allowTaint为true时这段代码没什么用,下面解释)
  };
  // 使用html2canvas进行截图
  const canvas = await html2canvas(element, html2canvasOptions);

  exportPdf({ canvas, fileName });
};
