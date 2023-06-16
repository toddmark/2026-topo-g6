const list = require('./list.json');
const info = require('./info.json');

module.exports = [
  {
    url: '/api/v1/index/widget/list',
    type: 'post',
    response: c => {
      let { pageNum, pageSize } = c.body
      pageNum = Number.parseInt(pageNum)
      pageSize = Number.parseInt(pageSize)
      const result = list.slice((pageNum-1)*pageSize, pageNum*pageSize)
      return {
        status: 200,
        data: {
          total: list.length,
          rows: result
        }
      }
    }
  },
  {
    url: '/api/v1/index/widget/data/',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: info
      }
    }
  },
  {
    url: '/api/v1/index/widget/',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: info
      }
    }
  },
]
