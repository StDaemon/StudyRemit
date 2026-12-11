"""Summarize the results produced by tools.feed_monitor."""
import argparse
import json
from pathlib import Path

def report(folder):
    settings=json.loads((folder/'settings.json').read_text(encoding='utf-8'))
    attempts={k:[] for k in settings['intervals']}
    beats=[]
    for line in (folder/'events.jsonl').read_text(encoding='utf-8').splitlines():
        event=json.loads(line)
        beats.append(event['elapsed_seconds'])
        for name,r in event['feeds'].items():attempts[name].append(r)
    endfile=folder/'completed.json'
    complete=json.loads(endfile.read_text(encoding='utf-8')) if endfile.exists() else {}
    maxgap=max((b-a for a,b in zip([0]+beats,beats)),default=0)
    result=['StudyRemit · 24 小时公开报价监测',f"起始 UTC {settings['started']}",f"实际记录 {beats[-1] if beats else 0:.1f} 秒，最长检查间隔 {maxgap:.1f} 秒。",f"状态 {'已结束' if complete else '运行中'}",'','数据源 | 尝试 | 成功 | 失败 | 最后一次结果']
    for name,rows in attempts.items():
        ok=sum(1 for r in rows if not r['error'] and r['success']==r['attempted'])
        result.append(f"{name} | {len(rows)} | {ok} | {len(rows)-ok} | "+(rows[-1]['error'] or '成功' if rows else '待检查'))
    if complete:result.append('结束 UTC '+complete['ended'])
    return '\n'.join(result)+'\n'

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    print(report(parser.parse_args().directory), end='')
