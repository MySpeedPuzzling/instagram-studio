#!/bin/zsh
# Background publisher (launchd job com.msp-instagram.publisher, every 10 min): runs tools/scheduled/publisher.ts,
# which publishes only owner-approved drafts whose scheduled time has come (status `scheduled`). No Claude involved.
# Log: var/scheduled/publisher.log. Install with tools/scheduled/schedule.sh publisher.
REPO="${0:A:h:h:h}"
export PATH=/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:/usr/bin:/bin:/usr/sbin:/sbin
cd "$REPO" || exit 1
mkdir -p var/scheduled
node tools/scheduled/publisher.ts 2>&1 | grep -v "ExperimentalWarning\|trace-warnings" \
  | sed -E 's/access_token=[^& ]+/access_token=<redacted>/g; s/Bearer [A-Za-z0-9._-]+/Bearer <redacted>/g; s#postgres(ql)?://[^ ]+#postgres://<redacted>#g' >> var/scheduled/publisher.log
