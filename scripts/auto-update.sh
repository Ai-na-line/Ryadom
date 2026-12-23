#!/bin/sh
# Автообновление «Рядом» на NAS: раз в UPDATE_EVERY секунд проверяет ветку main на GitHub
# и, если появились изменения, пересобирает только контейнер сайта (app). База и .env не трогаются.
set -u
DIR="${STACK_DIR:?нужен STACK_DIR}"
BRANCH="${UPDATE_BRANCH:-main}"
EVERY="${UPDATE_EVERY:-300}"
log() { echo "$(date '+%Y-%m-%d %H:%M:%S') $*"; }

command -v git >/dev/null || apk add --no-cache git >/dev/null
git config --global --add safe.directory "$DIR"
cd "$DIR" || exit 1
log "Автообновление запущено: $DIR, ветка $BRANCH, проверка каждые $EVERY с"

while true; do
  if git fetch -q origin "$BRANCH" 2>/tmp/fetch.err; then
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
    log "Не удалось связаться с GitHub: $(cat /tmp/fetch.err)"
  fi
  sleep "$EVERY"
done
