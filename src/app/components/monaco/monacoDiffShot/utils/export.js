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

  // 设置 PDF 的宽度和高度
  const pdfWidth = (contentWidth / 2) * 0.75;
  const pdfHeight = (contentHeight / 2) * 0.75;

  // 创建 PDF 实例并添加图像
  const PDF = new JsPdf("p", "pt", [pdfWidth, pdfHeight]);
  PDF.addImage(pageData, "JPEG", 0, 0, pdfWidth, pdfHeight);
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
