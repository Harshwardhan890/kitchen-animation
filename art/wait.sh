# wait.sh <job> <count>: returns when the files are there or the job reports an error
until [ "$(find ~/flow-mcp-out/$1 -name 'scene-*.png' 2>/dev/null | wc -l)" -ge "$2" ] || grep -q '"status": "failed"' "${3:-art/run1.log}" || ! pgrep -f flow.mjs >/dev/null; do sleep 3; done
find ~/flow-mcp-out/$1 -name '*.png' | wc -l; tail -4 "${3:-art/run1.log}" | cut -c1-300
