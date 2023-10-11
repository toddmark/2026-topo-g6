// import Cookies from 'js-cookie'

const TokenKey = 'Hite-Token'

export function getToken() {
  let tk = localStorage.getItem(TokenKey);
  return tk;
}

export function setToken(token) {
  if(token == null || token == ""){
    console.log("set token null");
  }
  localStorage.setItem(TokenKey, token)
}

export function removeToken() {
  console.log("remove token");
  localStorage.removeItem(TokenKey)
}

