const mockDispatchList = require('./dispatchList.json');
const mockDispatchInfo = require('./dispatchInfo.json');

module.exports = [
  {
    url: '/monitor/api/v1/monitor/dispatch/page',
    type: 'post',
    response: c => {
      let { pageNum, pageSize } = c.body
      pageNum = Number.parseInt(pageNum)
      pageSize = Number.parseInt(pageSize)
      const result = mockDispatchList.slice((pageNum-1)*pageSize, pageNum*pageSize)
      return {
        status: 200,
        data: {
          total: mockDispatchList.length,
          rows: result
        }
      }
    }
  },
  {
    url: '/monitor/api/v1/monitor/dispatch/',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: mockDispatchInfo[0]
      }
    }
  },
  {
    url: '/monitor/api/v1/monitor/dispatch/',
    type: 'delete',
    response: c => {
      return {
        status: 200
      }
    }
  },
]
