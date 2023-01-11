const mockSession = require('./session.json');


module.exports = [
  {
    url: '/sso/api/session',
    type: 'get',
    response: c => {
        return mockSession;
    }
  }
]
