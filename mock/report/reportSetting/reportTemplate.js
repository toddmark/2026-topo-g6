const mockReportTemplateList = require('./reportTemplateList.json');
const mockReportTemplateInfo = require('./reportTemplateInfo.json');

module.exports = [
  {
    url: '/ops/api/v1/report/template/list',
    type: 'post',
    response: c => {
      let { name, pageNum, pageSize } = c.query
      pageNum = Number.parseInt(pageNum)
      pageSize = Number.parseInt(pageSize)
      let tempList = mockReportTemplateList
      if (name && name.trim()) {
        tempList = mockReportTemplateList.filter(item => item.name.includes(name.trim()))
      }
      const result = tempList.slice((pageNum-1)*pageSize, pageNum*pageSize)
      return {
        status: 200,
        data: {
          total: tempList.length,
          data: result
        }
      }
    }
  },
  {
    url: '/ops/api/v1/report/template/',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: mockReportTemplateInfo[0]
      }
    }
  },
  {
    url: '/ops/api/v1/report/template',
    type: 'delete',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/ops/api/v1/report/template',
    type: 'put',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/ops/api/v1/report/template',
    type: 'post',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: 'api/v1/report/template/view/',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: mockReportTemplateInfo[0].data
      }
    }
  },
]
