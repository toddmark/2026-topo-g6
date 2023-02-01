const mockReportRuleList = require('./reportRuleList.json');
const mockReportRuleInfo = require('./reportRuleInfo.json');

module.exports = [
  {
    url: '/ops/api/v1/report/rule/list',
    type: 'post',
    response: c => {
      let { name, pageNum, pageSize } = c.query
      pageNum = Number.parseInt(pageNum)
      pageSize = Number.parseInt(pageSize)
      let tempList = mockReportRuleList
      if (name && name.trim()) {
        tempList = mockReportRuleList.filter(item => item.name.includes(name.trim()))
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
    url: '/ops/api/v1/report/rule/',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: mockReportRuleInfo[0]
      }
    }
  },
  {
    url: '/ops/api/v1/report/rule',
    type: 'delete',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/ops/api/v1/report/rule',
    type: 'put',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/ops/api/v1/report/rule',
    type: 'post',
    response: c => {
      return {
        status: 200
      }
    }
  }
]
