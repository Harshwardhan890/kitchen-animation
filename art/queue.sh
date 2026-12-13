# sh queue.sh <job>... : runs Flow jobs one at a time, up to three tries each, skipping finished ones
for j in "$@"; do for t in 1 2 3; do [ -f ~/flow-mcp-out/$j/scene-01.png ] && break; echo "== $j try $t"; caffeinate -i node flow.mjs jobs/$j.json; done; done; echo QUEUE DONE
