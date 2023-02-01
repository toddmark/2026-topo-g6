const mockDataSetList = require('./dataSetList.json');
const mockDataSetInfo = require('./dataSetInfo.json');
const mockDataSetTest = require('./dataSetTest.json');

module.exports = [
  {
    url: '/ops/api/v1/report/dataSet/list',
    type: 'post',
    response: c => {
      let { name, pageNum, pageSize } = c.query
      pageNum = Number.parseInt(pageNum)
      pageSize = Number.parseInt(pageSize)
      let tempList = mockDataSetList
      if (name && name.trim()) {
        tempList = mockDataSetList.filter(item => item.name.includes(name.trim()))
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
    url: '/ops/api/v1/report/dataSet/test',
    type: 'post',
    response: c => {
      return {
        status: 200,
        data: mockDataSetTest
      }
    }
  },
  {
    url: '/ops/api/v1/report/dataSet/',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: mockDataSetInfo[0]
      }
    }
  },
  {
    url: '/ops/api/v1/report/dataSet',
    type: 'delete',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/ops/api/v1/report/dataSet',
    type: 'put',
    response: c => {
      return {
        status: 200
      }
    }
  },
  {
    url: '/ops/api/v1/report/dataSet',
    type: 'post',
    response: c => {
      return {
        status: 200
      }
    }
  }
]
