# Current Flow queue
curl -s -m 60 -X POST -H "x-flow-token: $(cat ~/.flow-mcp/token)" -H 'content-type: application/json' -d '{}' http://127.0.0.1:8787/api/status | python3 -I -c "
import json,sys; d=json.load(sys.stdin); print(d.get('pacing')); [print({k:(str(v)[:400]) for k,v in j.items() if k in('id','status','project','progress','error','note')}) for j in d['jobs'][-3:]]"
