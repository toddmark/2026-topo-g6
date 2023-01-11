const mockRole = require('./role.json');

module.exports = [
  {
    url: '/sso/api/role',
    type: 'get',
    response: c => {
      // return {
      //   status: 200,
        return mockRole;
      // }
    }
  }
]
