const mockAccountGroup = require('./accountGroup.json');


module.exports = [
  {
    url: '/sso/api/accountGroup',
    type: 'get',
    response: c => {
      // return {
      //   status: 200,
        return mockAccountGroup;
      // }
    }
  }
]
