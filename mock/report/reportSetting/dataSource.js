const mockDataSourceList = require('./dataSourceList.json');
const mockDataSourceInfo = require('./dataSourceInfo.json');

module.exports = [
  {
    url: '/ops/api/v1/report/dataSource/list',
    type: 'post',
    response: c => {
      let { name, pageNum, pageSize } = c.query
      pageNum = Number.parseInt(pageNum)
      pageSize = Number.parseInt(pageSize)
      let tempList = mockDataSourceList
      if (name && name.trim()) {
        tempList = mockDataSourceList.filter(item => item.name.includes(name.trim()))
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
    url: '/ops/api/v1/report/dataSource/',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: mockDataSourceInfo[0]
      }
    }
  },
  {
    url: '/ops/api/v1/report/dataSource',
    type: 'delete',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/ops/api/v1/report/dataSource',
    type: 'put',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/ops/api/v1/report/dataSource',
    type: 'post',
    response: c => {
      return {
        status: 200
      }
    }
  }
]
