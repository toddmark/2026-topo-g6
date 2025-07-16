// 创建全局缓存，避免重复请求
const svgCache = new Map();

export const loadImage = async (args = {}) => {
  const { url } = args;
  const result = { imgSrc: url };

  // 检查缓存
  if (svgCache.has(url)) {
    result.imgSrc = svgCache.get(url);
    return result;
  }

  // 缓存不存在，则加载并缓存
  try {
    // 异步检查是否为 SVG
    const response = await fetch(url, {
      method: "HEAD", // 仅获取头部信息，节省带宽
      credentials: "include", // 包含凭据
    });

    if (!response.ok) return result;

    const contentType = response.headers.get("content-type");
    const isSvg = contentType && contentType.includes("svg");

    if (isSvg) {
      const { pngUrl, success } = await convertSvgToPng({ url });

      result.imgSrc = pngUrl;

      if (success) {
        svgCache.set(url, pngUrl);
      }
    } else {
      result.imgSrc = url;
    }
  } catch (error) {
    console.error("Image load error:", error);
  }

  return result;
};

export const convertSvgToPng = async (args = {}) => {
  const { url } = args;
  const result = { success: false, pngUrl: url };

  try {
    // 1. 获取 SVG 文本
    const response = await fetch(url, { credentials: "include" });
    if (!response.ok) return;

    const svgText = await response.text();

    // 2. 创建 SVG blob
    const blob = new Blob([svgText], { type: "image/svg+xml" });
    const svgUrl = URL.createObjectURL(blob);

    // 3. 加载 SVG 到 Image 对象
    const img = new Image();
    img.crossOrigin = "Anonymous";

    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = svgUrl;
    });

    // 4. 创建 Canvas 并绘制
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);

    // 5. 转换为 PNG base64
    const pngData = canvas.toDataURL("image/png");

    // 6. 更新图片源并缓存
    result.pngUrl = pngData;
    result.success = true;

    // 7. 清理内存
    URL.revokeObjectURL(svgUrl);
  } catch (error) {
    console.error("SVG to PNG conversion failed:", error);
  }

  return result;
};
