import healthReportService from '@/api/operation/healthReportService.js'
import * as echarts from 'echarts';
import htmlDocx from "html-docx-js/dist/html-docx";
import {saveAs} from "file-saver";
import html2canvas from 'html2canvas';
import JsPdf from 'jspdf';
import './mock.js';

export default {
  name: 'healthViewReport',
  components: {},
  computed: {},
  data() {
    return {
      loading: false,
      report: {
        id: null,
        title: "",
        score: 100,
        resourceCount: 0,
        issueCount: 0,
        groupScores: [100, 100, 100, 100, 100, 100]
      },
      scoreChart: null,
      scoreChartOption: null
    }
  },
  created() {
    this.getData(this.$route.params.id)
  },
  methods: {
    getData(id) {
      healthReportService.getReport(id).then(res => {
        if (res.status === 200) {
          this.report = {...this.report, ...res.data};
          this.updateChart();
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    initChart() {
      if (this.scoreChart) {
        this.updateChart();
        return;
      }
      this.scoreChart = echarts.init(this.$refs.reportScoreChart, 'hiteTheme')
      const series = [{
        type: 'radar',
        data: [{
          value: this.report.groupScores
        }]
      }];
      this.scoreChartOption = {
        radar: {
          indicator: [
            {name: '广播抑制', max: 100, min: 0},
            {name: '网管资源', max: 100, min: 0},
            {name: '硬件状态', max: 100, min: 0},
            {name: '故障统计', max: 100, min: 0},
            {name: '性能指标', max: 100, min: 0},
            {name: '拓扑结构', max: 100, min: 0}
          ]
        },
        series: series
      };
      this.scoreChart.setOption(this.scoreChartOption, true);
    },
    updateChart() {
      if (this.scoreChart) {
        this.scoreChart.setOption({
          series: [{
            type: 'radar',
            data: [{
              value: this.report.groupScores
            }]
          }]
        });
      } else {
        this.initChart();
      }
    },
    goBack() {
      this.$toPage({
        name: 'healthReports'
      }, true)
    },
    exportPdf() {
      this.loading = true;
      setTimeout(() => {
        const filename = this.report.title + ".pdf";
        html2canvas(this.$refs.healthViewReportContent, {scale: 1.5}).then((canvas) => {
          // 创建PDF文档
          const pdf = new JsPdf({
            orientation: 'p',  // 页面方向，可以是 'portrait' 或 'landscape'
            unit: 'px',  // 尺寸单位，可以是 'mm', 'cm', 'in', 或 'px'
            format: 'a4'  // 页面格式，这里设置为A4
          });
          const targetWidth = pdf.internal.pageSize.getWidth(); // 获取 PDF 的宽度
          const originalWidth = canvas.width;
          const originalHeight = canvas.height;
          // 将canvas转换为图片并添加到PDF中
          pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, targetWidth, originalHeight * targetWidth / originalWidth);
          // 保存PDF文档
          pdf.save(filename)
          this.loading = false;
        });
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
    }
  }
}
