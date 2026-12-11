"""Run the normal public-feed schedule for one real day in an isolated directory."""
import argparse
import json
import sqlite3
import time
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path

import market

def utc():
    return datetime.now(timezone.utc).isoformat()

def run(folder):
    folder.mkdir(exist_ok=False, parents=True)
    def connect():
        con = sqlite3.connect(folder/'observations.sqlite', timeout=30)
        con.row_factory = sqlite3.Row
        return con
    with closing(connect()) as con:
        con.executescript(Path(__file__).with_name('schema.sql').read_text())
    start=time.monotonic()
    metadata={'started':utc(),'seconds':86400,'poll_seconds':60,'intervals':{n:v[1] for n,v in market.JOBS.items()}}
    (folder/'settings.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2))
    counts={name:0 for name in market.JOBS}
    with (folder/'events.jsonl').open('x',buffering=1) as log:
        while True:
            tick=time.monotonic()
            due=market.refresh_due(connect)
            with closing(connect()) as con:
                feeds={r['name']:dict(r) for r in con.execute('select name,attempted,success,error,length(payload) as payload_bytes from feeds')}
            event={'utc':utc(),'elapsed_seconds':round(time.monotonic()-start,1),'due':due,'feeds':{n:feeds[n] for n in due if n in feeds}}
            print(json.dumps(event,ensure_ascii=False),file=log,flush=True)
            from day_result import report
            (folder/'STATUS.txt').write_text(report(folder))
            for name in due: counts[name]+=1
            if tick-start>=86400 and (min(counts.values())>=2 or tick-start>=86700):break
            time.sleep(60)
    (folder/'completed.json').write_text(json.dumps({'ended':utc(),'elapsed_seconds':time.monotonic()-start},indent=2))

    (folder/'STATUS.txt').write_text(report(folder))

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('directory',type=Path)
    run(parser.parse_args().directory)
