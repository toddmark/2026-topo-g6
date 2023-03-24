const mockResourceTree = require('./resourceTree.json');

module.exports = [
  {
    url: '/cmdb/api/v1/resource/class',
    type: 'get',
    response: c => {
      return {
        status: 200,
        data: mockResourceTree
      }
    }
  },


]
