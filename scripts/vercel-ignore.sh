#!/usr/bin/env bash
# Vercel runs this before a build. Exit 0 skips the build, and exit 1 builds.
# The showcase and the registry read nothing from templates/ or README.md.
# Any doubt or error ends in a build.

same_site() {
  git diff --quiet "$1" HEAD -- . ':!templates' ':!README.md' 2>/dev/null
}

previous="${VERCEL_GIT_PREVIOUS_SHA:-}"

if [ -n "$previous" ]; then
  # The same commit again is a redeploy by hand, for example after a new setting.
  [ "$previous" = "$(git rev-parse HEAD)" ] && exit 1
  same_site "$previous" && exit 0
  exit 1
fi

# The first deploy of a preview branch has no previous commit. Compare it with main.
if [ "${VERCEL_ENV:-}" = "preview" ]; then
  git fetch --quiet --depth=1 https://github.com/pinoaudrey/ui.git main 2>/dev/null || exit 1
  same_site FETCH_HEAD && exit 0
fi

exit 1
