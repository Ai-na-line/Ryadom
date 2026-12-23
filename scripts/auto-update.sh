#!/bin/sh
# Автообновление «Рядом» на NAS: раз в UPDATE_EVERY секунд проверяет ветку main на GitHub
# и, если появились изменения, пересобирает только контейнер сайта (app). База и .env не трогаются.
set -u
DIR="${STACK_DIR:?нужен STACK_DIR}"
BRANCH="${UPDATE_BRANCH:-main}"
EVERY="${UPDATE_EVERY:-300}"
log() { echo "$(date '+%Y-%m-%d %H:%M:%S') $*"; }

# Интернет в офисе обрывает часть соединений, поэтому всё с повторами и таймаутами.
until command -v git >/dev/null; do
  apk add --no-cache git >/dev/null 2>&1 || { log "Не удалось установить git, повтор через 30 с"; sleep 30; }
done
fetch() {
  for i in 1 2 3 4 5; do
    timeout 60 git -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=30 fetch -q origin "$BRANCH" 2>/tmp/fetch.err && return 0
    sleep 10
  done
  return 1
}
git config --global --add safe.directory "$DIR"
cd "$DIR" || exit 1
log "Автообновление запущено: $DIR, ветка $BRANCH, проверка каждые $EVERY с"

while true; do
  if fetch; then
    LOCAL=$(git rev-parse HEAD); REMOTE=$(git rev-parse "origin/$BRANCH")
    if [ "$LOCAL" != "$REMOTE" ]; then
      log "Новая версия $(git log -1 --format='%h %s' "origin/$BRANCH"), обновляю"
      git reset -q --hard "origin/$BRANCH"
      if docker compose up -d --build --no-deps app; then
        log "Готово: $(git rev-parse --short HEAD)"
        docker image prune -f >/dev/null 2>&1
      else
        log "Ошибка сборки, сайт работает на прежней версии контейнера"
      fi
    fi
  else
    log "GitHub не ответил за 5 попыток: $(cat /tmp/fetch.err)"
  fi
  sleep "$EVERY"
done
