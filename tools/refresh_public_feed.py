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
    "Federal Reserve issues FOMC statement": ("FOMC 성명", "연준의 정책 결정문입니다. 결정 내용과 발표 시점은 원문에서 확인할 수 있습니다."),
    "Federal Reserve Board and Federal Open Market Committee release economic projections": ("FOMC 경제 전망", "연준이 공개한 경제 전망 자료입니다. 시장 전망과 개별 기업의 결제 일정은 별개입니다."),
    "Minutes of the Federal Open Market Committee": ("FOMC 의사록", "연준이 공개한 회의 기록입니다. 다음 회의의 결정이나 환율 방향을 뜻하지 않습니다."),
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
