#!/bin/sh
set -e

mkdir -p /app/backend/data
mkdir -p /var/log

exec /usr/bin/supervisord -c /etc/supervisord.conf
