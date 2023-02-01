const mockCommunicationList = require('./communicationList.json');

module.exports = [
  {
    url: '/ops/api/system/communicationList',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: {
          data: mockCommunicationList
        }
      }
    }
  },
  {
    url: '/ops/api/system/saveCommunication',
    type: 'post',
    response: c => {
      return {
        status: 200,
      }
    }
  },
  {
    url: '/ops/api/system/testCommunication',
    type: 'post',
    response: c => {
      return {
        status: 200,
      }
    }
  },
  {
    url: '/ops/api/system/startStopCommunication',
    type: 'get',
    response: c => {
      return {
        status: 200,
      }
    }
  },
]
