const mockAccount = require('./account.json');


module.exports = [
  {
    url: '/sso/api/account',
    type: 'get',
    response: c => {
      // return {
      //   status: 200,
        return mockAccount;
      // }
    }
  }
]
