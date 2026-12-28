"""Refresh the public Fed RSS snapshot before deployment. No customer data is sent."""
from datetime import date, timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import argparse
import json
import re
import xml.etree.ElementTree as ET

FEED = "https://www.federalreserve.gov/feeds/press_monetary.xml"
TARGET = Path(__file__).resolve().parents[1] / "dist" / "feed-snapshot.js"
TITLES = {
    "Federal Reserve issues FOMC statement": ("FOMC 성명", "연준이 기준금리 결정과 미국의 물가, 고용에 대한 평가를 발표했다."),
    "Federal Reserve Board and Federal Open Market Committee release economic projections": ("FOMC 경제 전망", "연준이 회의 참가자들의 성장률, 실업률, 물가 상승률과 금리 전망을 공개했다."),
    "Minutes of the Federal Open Market Committee": ("FOMC 의사록", "연준이 지난 회의의 금리 결정 과정과 위원들의 경기 판단을 담은 의사록을 공개했다."),
}

# Only apply reviewed figures to the exact release they came from.
REVIEWED = {
    "monetary20261209a": ("미 연준, 기준금리 0.25%p 인상", "연방기금금리 목표 범위는 연 4.00~4.25%로 올랐다. 표결에 참여한 12명 모두 인상에 찬성했다."),
    "monetary20261209b": ("연준, 2027년 미국 성장률 전망 상향", "12월 회의 참가자들의 2027년 실질 GDP 성장률 전망 중간값은 2.5%로, 9월 전망보다 0.1%p 높아졌다."),
    "monetary20261118a": ("10월 FOMC 의사록 공개", "10월 회의에서 위원 10명은 기준금리를 연 3.75~4.00%로 유지하는 데 찬성했고, 2명은 0.25%p 인상을 지지했다."),
}

def collect(data, as_of):
    out = []
    for item in ET.fromstring(data).findall("./channel/item"):
        title = (item.findtext("title") or "").strip()
        match = next((v for key,v in TITLES.items() if title.startswith(key)), None)
        if not match:
            continue
        url = (item.findtext("link") or "").strip()
        parsed = urlsplit(url)
        if parsed.scheme != "https" or parsed.netloc != "www.federalreserve.gov" or not re.fullmatch(r"/newsevents/pressreleases/monetary\d+[a-z]+\.htm",parsed.path):
            continue
        sent = parsedate_to_datetime(item.findtext("pubDate")).date()
        if not as_of-timedelta(days=35) <= sent <= as_of:
            continue
        suffix=parsed.path.rsplit("/",1)[-1].split(".")[0]
        match = REVIEWED.get(suffix, match)
        out.append({"id":suffix,"kind":"뉴스","title":match[0],"publisher":"미 연방준비제도","date":sent.isoformat(),"label":f"발표 {sent:%m.%d} / 미국 현지","url":url,"tags":["달러","금리"],"companies":["c1","c2","c3","c4","c5"],"summary":match[1],"reason":"달러 수취 또는 지급 일정이 있는 기업에 통화정책 배경을 설명할 때 참고할 자료입니다."})
    return sorted({x["id"]:x for x in out}.values(),key=lambda x:x["date"],reverse=True)[:3]

if __name__=="__main__":
    arg=argparse.ArgumentParser()
    arg.add_argument("--date",type=date.fromisoformat,default=date.today())
    as_of=arg.parse_args().date
    with urlopen(Request(FEED,headers={"User-Agent":"KIT public feed snapshot/1.0"}),timeout=12) as response:
        if response.geturl()!=FEED:
            raise RuntimeError("Unexpected feed redirect; existing snapshot was not changed.")
        data=response.read(1048577)
    if len(data)>1048576:
        raise RuntimeError("Feed too large; existing snapshot was not changed.")
    rows=collect(data,as_of)
    if not rows:
        raise RuntimeError("No eligible RSS items; existing snapshot was not changed.")
    tmp=TARGET.with_suffix(".tmp")
    tmp.write_text("window.KIT_RSS = "+json.dumps({"collected":as_of.isoformat(),"items":rows},ensure_ascii=True,separators=(",",":"))+";\n",encoding="utf-8")
    tmp.replace(TARGET)
    print(f"Saved {len(rows)} Federal Reserve RSS items for {as_of}")
