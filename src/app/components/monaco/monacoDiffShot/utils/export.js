import html2canvas from "html2canvas";
import JsPdf from "jspdf";
import { timeoutPromise } from "@/utils/index";

const exportPdf = (params) => {
  const { canvas } = params;
  const fileName = params.fileName || "导出pdf";
  // 设置内容的宽高
  const contentWidth = canvas.width;
  const contentHeight = canvas.height;
  // 设置生成图片的宽高
  let pageData = canvas.toDataURL("image/jpeg", 1);

  // 设置 PDF 的宽度和高度 px转pt
  const pdfWidth = (contentWidth / 2) * 0.75;
  let pdfHeight = (contentHeight / 2) * 0.75;
  // 高度最小为1000
  const minPageHeight = Math.max(600, pdfHeight);

  // 创建 PDF 实例并添加图像
  // let PDF = new JsPdf("portrait", "pt", "a4");
  // perPageMaxHeight是每页最大高度，超过该高度则进行分页
  const perPageMaxHeight = 14400;
  const PDF = new JsPdf("p", "pt", [
    pdfWidth,
    Math.min(minPageHeight, perPageMaxHeight),
  ]);
  // PDF.addImage(pageData, "JPEG", 0, 0, pdfWidth, pdfHeight);
  let position = 0;

  // 当内容不超过a4纸一页的情况下
  if (pdfHeight < perPageMaxHeight) {
    PDF.addImage(pageData, "JPEG", 0, 0, pdfWidth, pdfHeight);
  } else {
    // 当内容超过a4纸一页的情况下，需要增加一页
    while (pdfHeight > 0) {
      PDF.addImage(pageData, "JPEG", 0, position, pdfWidth, perPageMaxHeight);
      pdfHeight -= perPageMaxHeight;
      position -= perPageMaxHeight;
      // 避免添加空白页
      if (pdfHeight > 0) {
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
