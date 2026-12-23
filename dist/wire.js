(() => {
  const kst = date => new Date(Date.parse(date) + 9*3600000).toISOString();
  const time = date => kst(date).slice(11,19);
  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  class MarketWire extends HTMLElement {
    category = '고객 행사';
    items = [];
    connectedCallback() {
      const alerts=this.querySelector('.relation-feed');
      const count=Number(alerts.dataset.count);
      const reminder=count?'관계 알림 '+count:'관계 알림';
      this.category=count?reminder:'고객 행사';
      const picks=this.querySelector(".picks");
      this.innerHTML = `
        <div class="wire-head">

          <div class="wire-tabs" role="group" aria-label="뉴스 분류"></div>
          <a href="#signals/settings" class="configure">추천 설정</a>
          <span hidden role="status">뉴스 수신 중…</span>
          <button hidden type="button" class="wire-refresh" aria-label="뉴스 새로고침" title="새로고침">↻</button>
        </div>
        <div class="wire-list" role="region" aria-label="시장 뉴스" tabindex="0"></div>`;
      this.list = this.querySelector('.wire-list');
      this.list.hidden=true;
      this.append(alerts,picks);
      const configure=this.querySelector('.configure');
      this.status = this.querySelector('[role=status]');
      this.refresh = this.querySelector('.wire-refresh');
      this.refresh.onclick = () => this.update();
      for (const label of [reminder,'고객 행사','전체 뉴스','외환','채권','증권','경제']) {
        const button = element('button', label);
        button.type = 'button';
        button.setAttribute('aria-pressed', label === this.category);
        button.onclick = () => {
          const events=label==='고객 행사';
          alerts.hidden=label!==reminder;
          picks.hidden=configure.hidden=!events;
          this.refresh.hidden=this.status.hidden=this.list.hidden=events||!alerts.hidden;
          this.category = label;
          for (const tab of button.parentNode.children) tab.setAttribute('aria-pressed', tab === button);
          this.render();
          this.list.scrollTop = 0;
        };
        this.querySelector('.wire-tabs').append(button);
      }
      if(count)this.querySelector(".wire-tabs button").click();
      this.update();
      this.timer = setInterval(() => { if (!document.hidden) this.update(); }, 60000);
    }
    disconnectedCallback() {
      clearInterval(this.timer);
      this.controller?.abort();
    }
    async update() {
      if (this.refresh.disabled) return;
      this.refresh.disabled = true;
      const controller = this.controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch('/api/wire', {signal: controller.signal});
        if (!response.ok) throw Error();
        const data = await response.json();
        if (controller !== this.controller) return;
        const items = data.items.filter(item => /^https:\/\/(www\.hankyung\.com|news\.einfomax\.co\.kr)\//.test(item.url)
          && item.title && Number.isFinite(Date.parse(item.publishedAt)));
        if (!items.length || !Number.isFinite(Date.parse(data.checkedAt))) throw Error();
        this.last = time(data.checkedAt);
        this.status.textContent = (data.partial ? '일부 수신  ' : '') + '1분 간격  ' + this.last + ' KST 확인';
        if (JSON.stringify(this.items) !== JSON.stringify(items) || !this.list.children.length) {
          this.items = items;
          this.render();
        }
      } catch {
        if (controller !== this.controller) return;
        this.status.textContent = '수신 실패' + (this.last ? '  마지막 확인 ' + this.last + ' KST' : '');
        if (!this.items.length) this.render();
      } finally {
        clearTimeout(timeout);
        if (controller === this.controller) this.refresh.disabled = false;
      }
    }
    render() {
      if (this.list.hidden) return;
      const open = new Set([...this.list.querySelectorAll('details[open]')].map(row => row.dataset.url));
      const active = document.activeElement?.closest('details')?.dataset.url;
      const today = kst(new Date().toISOString()).slice(0,10);
      const fragment = document.createDocumentFragment();
      let focus;
      for (const item of this.items) {
        if (this.category !== '전체 뉴스' && item.category !== this.category) continue;
        const row = document.createElement('details');
        row.dataset.url = item.url;
        row.open = open.has(item.url);
        const summary = document.createElement('summary');
        const date = kst(item.publishedAt).slice(0,10);
        const stamp = element('time', date === today ? time(item.publishedAt) : date.slice(5).replace('-','/') + ' ' + time(item.publishedAt).slice(0,5));
        stamp.dateTime = item.publishedAt;
        summary.append(stamp, element('b',item.category), element('span', item.title), element('small',item.source));
        const body = document.createElement('div');
        body.append(element('p',item.excerpt || item.title),
          element('span',[date,time(item.publishedAt),'KST  / ',item.source,item.author].join(' ')));
        const link = element('a','원문 보기');
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        body.append(link);
        if (active === item.url) focus = document.activeElement.tagName === 'A' ? link : summary;
        row.append(summary,body);
        fragment.append(row);
      }
      if (!fragment.childElementCount) fragment.append(element('p',this.items.length ?
        '이 분류에 수신된 기사가 없습니다.' : '뉴스를 불러올 수 없습니다. 1분 후 다시 시도합니다.'));
      this.list.replaceChildren(fragment);
      focus?.focus({preventScroll:true});
    }
  }
  customElements.define('kit-wire', MarketWire);
})();
