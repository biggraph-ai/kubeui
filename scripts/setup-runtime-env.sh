#!/bin/sh
#Note: this file should not have DOS CRLFs. just only LFs. Else we get "/docker-entrypoint.d/setup-runtime-env.sh: not found"

# don't crash if a command fails.
set +e

entrypoint_log() {
  if [ -z "${NGINX_ENTRYPOINT_QUIET_LOGS:-}" ]; then
    echo "$@"
  fi
}

# substitutes environment variables in template file to create current environment specific file
auto_envsubst() {
    # we have adopted this dynamic env variable solution from https://pumpingco.de/blog/environment-variables-angular-docker/
    entrypoint_log "substituting actual env variables in assets/env.js"
    envsubst < /usr/share/nginx/html/assets/config/env.template.js > /usr/share/nginx/html/assets/config/env.js
    entrypoint_log "final assets/env.js contains..."
    entrypoint_log "----------------------------"
    cat /usr/share/nginx/html/assets/config/env.js
    entrypoint_log "----------------------------"

}

# copies the environment specific roles file as the main file
copy_env_roles_file() {
  if [ -z "${SI_ENV_ROLES_FILE:-}" ]; then
    entrypoint_log "Env variable SI_ENV_ROLES_FILE not set. Using original roles.json file"
  else
    entrypoint_log "copying environment specific roles file as the main file"
    cp /usr/share/nginx/html/assets/config/${SI_ENV_ROLES_FILE} /usr/share/nginx/html/assets/config/roles.json
    entrypoint_log "copied /usr/share/nginx/html/assets/config/${SI_ENV_ROLES_FILE} to /usr/share/nginx/html/assets/config/roles.json"
  fi
  entrypoint_log "final roles.json file contains..."
  entrypoint_log "----------------------------"
  cat /usr/share/nginx/html/assets/config/roles.json
  entrypoint_log "----------------------------"
}

# copies the environment specific dashboard url json file as the main file
substitute_dashboard_urls() {
  if [ -z "${SI_DASH_URL_FILE_PATH:-}" ]; then
    entrypoint_log "Env variable SI_DASH_URL_FILE_PATH not set. Using original metrics_dashboard_urls.json file"
  else
    entrypoint_log "copying environment specific dashboard urls file as the main file"
    cp /usr/share/nginx/html/assets/config/${SI_DASH_URL_FILE_PATH} /usr/share/nginx/html/assets/config/metrics_dashboard_urls.json
    entrypoint_log "copied /usr/share/nginx/html/assets/config/${SI_DASH_URL_FILE_PATH} to /usr/share/nginx/html/assets/config/metrics_dashboard_urls.json"
  fi
  entrypoint_log "final metrics_dashboard_urls.json file contains..."
  entrypoint_log "----------------------------"
  cat /usr/share/nginx/html/assets/config/metrics_dashboard_urls.json
  entrypoint_log "----------------------------"
}

auto_envsubst

copy_env_roles_file

substitute_dashboard_urls

exit 0
