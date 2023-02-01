const mockReportItemsList = require('./reportItemsList.json');
const mockReportItemsInfo = require('./reportItemsInfo.json');
const mockRecordsNum = require('./recordsNum.json');
const mockRecordJson = require('./recordJson.json');

module.exports = [
  {
    url: '/ops/api/v1/report/record/list',
    type: 'post',
    response: c => {
      let { category, pageNum, pageSize } = c.query
      pageNum = Number.parseInt(pageNum)
      pageSize = Number.parseInt(pageSize)
      let tempList = mockReportItemsList
      if (typeof category != 'undefined' && category != null && category != '') {
        tempList = mockReportItemsList.filter(item => item.category == category)
      }
      const result = tempList.slice((pageNum-1)*pageSize, pageNum*pageSize)
      return {
        status: 200,
        data: {
          total: tempList.length,
          rows: result
        }
      }
    }
  },
  {
    url: '/ops/api/v1/report/record/queryByRuleName',
    type: 'get',
    response: c => {
      let ret = mockRecordsNum
      let sum = 0
      if(!c.reportRuleName || !c.reportRuleName.trim()) {
        for(let v of mockRecordsNum.values()) {
          sum += v.count
        }
      }else {
        for(let v of mockRecordsNum.values()) {
          if(v.reportRuleName == c.reportRuleName.trim()) {
            ret = [v]
            sum = v.count
            break
          }
        }
      }
      return {
        status: 200,
        data: {
          rows: ret,
          total: sum
        }
      }
    }
  },
  {
    url: '/ops/api/v1/report/record/view',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: mockRecordJson
      }
    }
  },
  {
    url: '/ops/api/v1/report/record/',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: mockReportItemsInfo[0]
      }
    }
  },
  {
    url: '/ops/api/v1/report/record',
    type: 'delete',
    response: c => {
      return {
        status: 200
      }
    }
  }
]
