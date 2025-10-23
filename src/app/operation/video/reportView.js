import videoReportService from "@/api/operation/videoReportService.js";
import videoSettingService from '@/api/operation/videoSettingService.js';
import * as echarts from "echarts";
import htmlDocx from "html-docx-js/dist/html-docx";
import { saveAs } from "file-saver";
import html2canvas from "html2canvas";
import JsPdf from "jspdf";
import { debounce } from "lodash";
import { getVideoReportStyle } from "./utils/constant";
import imgSetting from "@/app/components/imgSetting";
import watermark from "@/app/components/watermark";
import { outputPDF } from "./pdf-print";
import utils from "@/utils/utils.js";

export default {
  name: "healthReportView",
  components: { imgSetting, watermark },
  computed: {},
  data() {
    return {
      loading: false,
      report: {},
      scoreChart: null,
      scoreChartOption: null,
      reportComputed: {
        chartIndicator: [], // x轴刻度值
        chartValue: [], // y轴坐标值
        issueCount: 0,
      },
      typeIcon: {
        signal: "&#xe6b4;", // 信号丢失
        block: "&#xe6bd;", //  画面遮挡
        brightness: "&#xe6bb;", //  亮度异常
        snowNoise: "&#xe6b6;", //  雪花噪点
        sharpness: "&#xe6b8;", //  图像模糊
        jitter: "&#xe6ba;", //  画面抖动
        cameraMove: "&#xe6b5;", //  位移偏差
        viewFreeze: "&#xe6bc;", //  画面冻结
        lineNoise: "&#xe6b9;", //  条纹噪声
        color: "&#xe6b7;", //  色度异常
        unknown: "&#xe6ce;", // 未检测
      },
      strategyThreshold: {},
    };
  },
  watch: {
    "report.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.getData(this.$route.params.id);
    this.getDefaultSettingConfig()
  },
  methods: {
    getData(id) {
      videoReportService.getRecord(id).then((res) => {
        if (res.status === 200) {
          this.report = res.data;
          if (
            this.report.styleConfig &&
            this.report.styleConfig.length
          ) {
            this.report.styleConfig.sort((a, b) => a.sort - b.sort);
          } else {
            this.report.styleConfig = JSON.parse(
              JSON.stringify(getVideoReportStyle())
            );
            this.report.styleConfig.forEach(
              (item) => (item.enable = false)
            );
          }
          this.report.title =
            this.report.styleConfig &&
            this.report.styleConfig.length &&
            this.report.styleConfig[0].enable &&
            this.report.styleConfig[0].value
              ? this.report.styleConfig[0].value
              : "视频质量检测报告";
          this.updateChart();
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    initChart(element) {
      this.scoreChart = echarts.init(element, "hiteTheme");
      this.refreshChart()
    },
    refreshChart() {
      const series = [
        {
          type: "bar",
          barWidth: "40%",
          itemStyle: {
            normal: {
              label: {
                formatter: "{c}",
                show: true,
                position: "top",
                textStyle: {
                  fontWeight: "bolder",
                  fontSize: "14",
                  color: "#262626",
                },
              },
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {
                  offset: 1,
                  color: "#3db0fe",
                },
                {
                  offset: 0,
                  color: "#0a81d4",
                },
              ]),
              opacity: 1,
            },
          },
          data: this.reportComputed.chartValue.map(i => ({
            value: i,
            label: {
              color: "#262626",
              show: i != 0
            }
          })),
        },
      ];
      const total = this.report.result.total
      this.scoreChartOption = {
        title: {
          left: 5,
          subtext: "数量(台)",
          subtextStyle: {
            color: "#262626",
          },
        },
        grid: {
          left: "3%",
          right: 0,
          bottom: "3%",
          containLabel: true,
        },
        tooltip: {
          formatter(param) {
            if (param == null) {
              return ''
            }
            return param.marker + param.name + " : " + param.value + '(占比 : ' + parseInt(param.value * 10000 / total) / 100 + '%)'
          },
        },
        xAxis: [
          {
            type: "category",
            data: this.reportComputed.chartIndicator.map((item) => item.name),
            axisTick: {
              alignWithLabel: true,
            },
            axisLabel: {
              margin: 15,
              color: "#262626",
              hideOverlap: false,
              interval: 0,
              textStyle: {
                fontSize: 14,
              },
            },
            axisLine: {
              "lineStyle": {
                "color": "#DEDEDE"
              }
            },
          },
        ],
        yAxis: [
          {
            type: "value",
            minInterval: 1,
            axisLabel: {
              margin: 15,
              color: "#262626",
              textStyle: {
                fontSize: 14,
              },
            },
            axisTick: {
              lineStyle: {
                color: "#DEDEDE"
              }
            },
            splitLine: {
              lineStyle: {
                color: [
                  "#DEDEDE"
                ]
              }
            },
          },
        ],
        series,
      };
      this.scoreChart.setOption(this.scoreChartOption, true);
      if (this.reportComputed.issueCount === 0) {
        this.$refs.reportScoreChart.style.display = 'none';
      }
    },
    updateChart() {
      this.initReportComputed();
      if (this.scoreChart) {
        this.scoreChart.setOption({
          series: [
            {
              name: "Direct",
              type: "bar",
              barWidth: "60%",
              data: this.reportComputed.chartValue,
            },
          ],
        });
      } else {
        this.initChart(this.$refs.reportScoreChart);
      }
    },
    initReportComputed() {
      let categories =
        this.$store.getters.dictionaryInfo.video_inspect_strategy.options;
      if(this.report.result && this.report.result.resultList) {
        categories = categories.filter(cate => this.report.result.resultList.findIndex(r => r.inspectStrategy === cate.value) >= 0 )
      }

      this.reportComputed.issueCount = 0;
      let chartValues = categories.map((category) => {
        //报告中无此category，则视为满分
        if (!this.report.result || !this.report.result.resultList || this.report.result.resultList.length == 0) {
          return {
            value: 0,
            strategy: category.value,
            label: category.label
          };
        }
        let reportCategory = this.report.result.resultList.find(
          (reportCategory) => reportCategory.inspectStrategy === category.value
        );
        if (!reportCategory) {
          return {
            value: 0,
            strategy: category.value,
            label: category.label
          };
        }

        //从数据字典中取category的label和description
        reportCategory.label = category.label;

        //IP排序
        if (reportCategory.ipList && reportCategory.ipList.length) {
          reportCategory.ipList.sort((a, b) => {
            let _a = utils.ipFillZero(a.ip);
            let _b = utils.ipFillZero(b.ip);
            return _a < _b ? -1 : _a > _b ? 1 : 0;
          });
        }
        return {
          value: reportCategory.count,
          strategy: category.value,
          label: category.label
        };
      });

      chartValues.sort((a, b) => b.value - a.value);

      //统计问题数
      this.reportComputed.issueCount = this.report.result && this.report.result.resultList? this.report.result.resultList.filter(list => list.ipList && list.ipList.length > 0).length: 0

      let chartIndicators = chartValues.map((category) => {
        return {
          name: category.label,
          min: 0,
          max: 100,
          color: "#262626",
        };
      });
      for (let i = 0; i < chartValues.length; i++) {
        this.reportComputed.chartIndicator.push(chartIndicators[i]);
        this.reportComputed.chartValue.push(chartValues[i].value);
      }
    },
    goBack() {
      this.$backPage({
        to: {
          name: "videoReports",
        },
      });
    },
    exportPdfWithoutPaging() {
      this.loading = true;
      setTimeout(() => {
        const filename = this.report.title + ".pdf";
        html2canvas(this.$refs.healthViewReportContent, { scale: 1.5 }).then(
          (canvas) => {
            // 创建PDF文档
            const pdf = new JsPdf({
              orientation: "p", // 页面方向，可以是 'portrait' 或 'landscape'
              unit: "px", // 尺寸单位，可以是 'mm', 'cm', 'in', 或 'px'
              format: "a4", // 页面格式，这里设置为A4
            });
            const targetWidth = pdf.internal.pageSize.getWidth(); // 获取 PDF 的宽度
            const originalWidth = canvas.width;
            const originalHeight = canvas.height;
            // 将canvas转换为图片并添加到PDF中
            pdf.addImage(
              canvas.toDataURL("image/png"),
              "PNG",
              0,
              0,
              targetWidth,
              (originalHeight * targetWidth) / originalWidth
            );
            // 保存PDF文档
            pdf.save(filename);
            this.loading = false;
          }
        );
      }, 100);
    },
    exportPdfByPrint() {
      this.loading = true;
      setTimeout(() => {
        let iframe = document.getElementById("print-iframe");
        if (!iframe) {
          iframe = document.createElement("IFRAME");
          iframe.setAttribute("id", "print-iframe");
          iframe.setAttribute(
            "style",
            "position:absolute;width:0px;height:0px;left:-2000px;top:-5000px"
          );
          document.body.appendChild(iframe);
          let doc = iframe.contentWindow.document;
          let el = this.$refs.healthViewReportContent;
          doc.write(el.outerHTML);
          doc.close();
          iframe.contentWindow.focus();
          let chart = doc.getElementsByClassName("report-score-chart")[0];
          chart.innerHTML = "";
          chart.removeAttribute("_echarts_instance_");
          chart.id = "print_chart_" + Math.random();
          this.initChart(chart);
        }
        setTimeout(() => {
          iframe.contentWindow.print();
          if (navigator.userAgent.indexOf("MSIE") > 0) {
            document.body.removeChild(iframe);
          }
          this.loading = false;
        }, 1000);
      }, 100);
    },
    exportPdfWithPagingBad() {
      this.loading = true;
      setTimeout(() => {
        const filename = this.report.title + ".pdf";
        this.htmlToPdf(this.$refs.healthViewReportContent, filename).then(
          () => {
            this.loading = false;
          }
        );
      }, 100);
    },
    htmlToPdf(ele, pdfFileName) {
      let eleW = ele.offsetWidth; // 获得该容器的宽
      let eleH = ele.scrollHeight; // 获得该容器的高
      let eleOffsetTop = ele.offsetTop; // 获得该容器到文档顶部的距离
      let eleOffsetLeft = ele.offsetLeft; // 获得该容器到文档最左的距离
      let canvas = document.createElement("canvas");
      let abs = 0;
      let win_in =
        document.documentElement.clientWidth || document.body.clientWidth; // 获得当前可视窗口的宽度（不包含滚动条）
      let win_out = window.innerWidth; // 获得当前窗口的宽度（包含滚动条）
      if (win_out > win_in) {
        abs = (win_out - win_in) / 2; // 获得滚动条宽度的一半
      }
      canvas.width = eleW * 2; // 将画布宽&&高放大两倍
      canvas.height = eleH * 2;
      let context = canvas.getContext("2d");
      context.scale(2, 2); // 增强图片清晰度
      context.translate(-eleOffsetLeft - abs, -eleOffsetTop);
      return html2canvas(ele, {
        dpi: 300,
        useCORS: true, //允许canvas画布内可以跨域请求外部链接图片, 允许跨域请求。
      }).then((canvas) => {
        let contentWidth = canvas.width;
        let contentHeight = canvas.height;
        //一页pdf显示html页面生成的canvas高度;
        let pageHeight = (contentWidth / 592.28) * 841.89; // 这样写的目的在于保持宽高比例一致 pageHeight/canvas.width = a4纸高度/a4纸宽度// 宽度和canvas.width保持一致
        //未生成pdf的html页面高度
        let leftHeight = contentHeight;
        //页面偏移
        let position = 0;
        //a4纸的尺寸[595.28,841.89],单位像素，html页面生成的canvas在pdf中图片的宽高
        let imgWidth = 595.28;
        let imgHeight = (595.28 / contentWidth) * contentHeight;
        let pageData = canvas.toDataURL("image/jpeg", 1.0);
        let pdf = new JsPdf("p", "pt", "a4");
        //有两个高度需要区分，一个是html页面的实际高度，和生成pdf的页面高度(841.89)
        //当内容未超过pdf一页显示的范围，无需分页
        if (leftHeight < pageHeight) {
          //在pdf.addImage(pageData, 'JPEG', 左，上，宽度，高度)设置在pdf中显示；
          pdf.addImage(pageData, "JPEG", 5, 0, imgWidth, imgHeight);
          // pdf.addImage(pageData, 'JPEG', 20, 40, imgWidth, imgHeight);
        } else {
          // 分页
          while (leftHeight > 0) {
            pdf.addImage(pageData, "JPEG", 5, position, imgWidth, imgHeight);
            leftHeight -= pageHeight;
            position -= 841.89;
            //避免添加空白页
            if (leftHeight > 0) {
              pdf.addPage();
            }
          }
        }
        pdf.save(pdfFileName + ".pdf");
      });
    },
    exportPdfWithPagingGood() {
      this.loading = true;
      setTimeout(() => {
        const filename = this.report.title + ".pdf";
        try {
          outputPDF({
            element: this.$refs.healthViewReportContent,
            filename: filename,
          });
        } catch (error) {
          this.$errorTip(
            typeof error === "string" ? error : JSON.stringify(error)
          );
        }
        this.loading = false;
      }, 100);
    },
    exportWord() {
      this.loading = true;
      setTimeout(() => {
        const filename = this.report.title + ".docx";
        // 获取要导出的内容的 HTML
        const htmlContent = this.$refs.healthViewReportContent.outerHTML;
        // 将 HTML 转换为 Word 文档的 ArrayBuffer
        const blob = htmlDocx.asBlob(htmlContent);
        saveAs(blob, filename);
        this.loading = false;
      }, 100);
    },
    getDefaultSettingConfig() {
      return videoSettingService.getSetting().then(res => {
        const defaultSettingsConfig = res.data
        let categories = this.$store.getters.dictionaryInfo.video_inspect_strategy.options;
        this.strategyThreshold = {}
        categories.forEach(cate => {
          defaultSettingsConfig.forEach(item => {
            if(item.strategy === cate.value) {
              if(!this.strategyThreshold[item.strategy]) {
                this.strategyThreshold[item.strategy] = [item]
              } else {
                this.strategyThreshold[item.strategy].push(item)
              }
            }
          })
        })

      })
    },
  },
};
