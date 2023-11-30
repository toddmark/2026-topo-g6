# git pull
# node build/updateReleaseTime.js
# git add .
# git commit -m "update release time"
# git push

if [[ -z $(git status -s) ]] then
  echo 'clean'
  git pull
  node build/release.js
  git add .
  git commit -m "update release time"
else
  echo -e '\e[7m请先提交Untracked、Modified和Staged的文件~\e[0m'
  exit 1
fi