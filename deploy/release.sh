set -euo pipefail
umask 022
cd /srv/my-web
exec 9>.deploy.lock
flock -w 60 9

switch_release() {
  ln -s "$1" ".next-$$"
  mv -Tf ".next-$$" current
}

check_site() {
  local path
  for path in index.html "$@"; do
    local uri="/$path"
    if [[ $path == index.html ]]; then uri=/; fi
    curl -fsS --max-time 12 --resolve baiaikouun.cn:443:127.0.0.1 "https://baiaikouun.cn$uri" | cmp -s - "current/$path" || return 1
  done
}

case "${SSH_ORIGINAL_COMMAND:-}" in
  "rsync --server "*)
    /usr/bin/rrsync -wo -munge /srv/my-web/incoming
    exit
    ;;
  publish|rollback) ;;
  *) exit 64 ;;
esac

old=$(readlink current)
[[ $old =~ ^releases/[0-9]{8}-[0-9]{6}-[0-9]+$ ]]
if [[ $SSH_ORIGINAL_COMMAND == rollback ]]; then
  target=$(readlink previous)
  [[ $target =~ ^releases/[0-9]{8}-[0-9]{6}-[0-9]+$ && -f $target/index.html ]]
else
  test -s incoming/index.html
  test -d incoming/assets
  test -z "$(find incoming ! -type f ! -type d -print -quit)"
  target="releases/$(date -u +%Y%m%d-%H%M%S)-$$"
  mkdir "$target"
  cp -R incoming/. "$target/"
  chmod -R u+rwX,go+rX "$target"
fi

mapfile -t files < <(cd "$target" && find assets -type f -print)
(( ${#files[@]} > 0 ))
trap 'switch_release "$old"; echo "Restored $old" >&2' EXIT
trap 'exit 1' HUP INT TERM
switch_release "$target"
check_site "${files[@]}"
ln -sfn "$old" previous
trap - EXIT HUP INT TERM
echo "Live: $target"
keep=2
for dir in $(find releases -mindepth 1 -maxdepth 1 -type d | sort -r); do
  [[ $dir =~ ^releases/[0-9]{8}-[0-9]{6}-[0-9]+$ ]] || continue
  [[ $dir != "$old" && $dir != "$target" ]] || continue
  if (( keep < 5 )); then
    keep=$((keep+1))
  else
    rm -rf -- "$dir"
  fi
done
