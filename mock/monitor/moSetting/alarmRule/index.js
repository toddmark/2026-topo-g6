const mockAlarmRuleList = require('./alarmRuleList.json');
const mockAlarmRuleInfo = require('./alarmRuleInfo.json');

module.exports = [
  {
    url: '/monitor/api/v1/monitor/alarmRule/page',
    type: 'post',
    response: c => {
      let { pageNum, pageSize } = c.body
      pageNum = Number.parseInt(pageNum)
      pageSize = Number.parseInt(pageSize)
      const result = mockAlarmRuleList.slice((pageNum-1)*pageSize, pageNum*pageSize)
      return {
        status: 200,
        data: {
          total: mockAlarmRuleList.length,
          rows: result
        }
      }
    }
  },
  {
    url: '/monitor/api/v1/monitor/alarmRule/',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: mockAlarmRuleInfo[0]
      }
    }
  },
  {
    url: '/monitor/api/v1/monitor/alarmRule/',
    type: 'delete',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/monitor/api/v1/monitor/alarmRule/',
    type: 'post',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/monitor/api/v1/monitor/alarmRule/enable',
    type: 'put',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/monitor/api/v1/monitor/alarmRule/',
    type: 'put',
    response: c => {
      return {
        status: 200
      }
    }
  },
  
]
