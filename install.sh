#!/usr/bin/env sh
# Awesome-OS Sovereign Bootstrap Installer (POSIX sh)
# Installs awesome-os/infra control-plane tooling and osmium-sync.
set -eu

AWESOME_OS_HOME="${AWESOME_OS_HOME:-$HOME/.awesome-os}"
INFRA_REPO="${AWESOME_OS_INFRA_REPO:-https://github.com/awesome-os/infra.git}"
REGISTRY_URL="${AWESOME_OS_REGISTRY_URL:-https://awesome-os.github.io/capability-registry/}"

printf "Awesome-OS Sovereign Installer\n"
printf "  Target dir : %s\n" "$AWESOME_OS_HOME"
printf "  Infra repo : %s\n" "$INFRA_REPO"
printf "  Registry   : %s\n" "$REGISTRY_URL"

mkdir -p "$AWESOME_OS_HOME/bin" "$AWESOME_OS_HOME/repos"

if command -v git >/dev/null 2>&1; then
  if [ -d "$AWESOME_OS_HOME/repos/infra/.git" ]; then
    printf "Updating awesome-os/infra...\n"
    git -C "$AWESOME_OS_HOME/repos/infra" pull --ff-only
  else
    printf "Cloning awesome-os/infra...\n"
    git clone --depth 1 "$INFRA_REPO" "$AWESOME_OS_HOME/repos/infra"
  fi
else
  printf "Error: git is required to bootstrap Awesome-OS.\n" >&2
  exit 1
fi

if [ -f "$AWESOME_OS_HOME/repos/infra/bin/osmium-sync" ]; then
  ln -sf "$AWESOME_OS_HOME/repos/infra/bin/osmium-sync" "$AWESOME_OS_HOME/bin/osmium-sync"
  chmod +x "$AWESOME_OS_HOME/bin/osmium-sync"
elif [ -f "$AWESOME_OS_HOME/repos/infra/osmium-sync.sh" ]; then
  ln -sf "$AWESOME_OS_HOME/repos/infra/osmium-sync.sh" "$AWESOME_OS_HOME/bin/osmium-sync"
  chmod +x "$AWESOME_OS_HOME/bin/osmium-sync"
fi

printf "\nAwesome-OS bootstrap complete.\n"
printf "Add %s/bin to your PATH to run osmium-sync.\n" "$AWESOME_OS_HOME"
printf "Web OOBE & docs: https://awesome-os.github.io/installer/\n"
