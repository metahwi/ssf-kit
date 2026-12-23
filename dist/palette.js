(() => {
  const themes = [
    ['spot','스팟','Spot','01428a 5071c0 e8efff d3a518'],
    ['classic','클래식','Classy','01428a a7aabc 737687 821a33 bc5061'],
    ['skip','스킵 셰이드','Skip Shade Gradient','01428a 0082be 00c0d0 6ffacc'],
    ['highlight','하이라이트','Highlight','6ffacc 69a7ff f1f1e6 fff7d6'],
    ['twisted','트위스티드','Twisted Spot','01428a d3a518 ffeeca 867555'],
    ['generic','제네릭','Generic Gradient','01428a 894b98 d6598c ff8071 ffba5e f9f871'],
    ['cube','Cube Palette','Cube Palette','01428a 7cb6b2 fff7d6'],
    ['switch','Small Switch Palette','Small Switch Palette','01428a e3f1ef 418d89'],
    ['natural','Natural Palette','Natural Palette','01428a 858fbb f6f9ff f1f1e6'],
    ['jang',"Samsung Futures 2026","Samsung Futures 2026",'003cdc 21d5ff 50ffc8 fcfbb8'],
    ["sf26v2","Samsung Futures 2026 v2","Samsung Futures 2026 v2","003cdc 21d5ff 50ffc8 f9f871"],
    ["sf26v3","Samsung Futures 2026 v3","Samsung Futures 2026 v3","003cdc 21d5ff 50ffc8 f9f871"]
  ];
  const key = 'kit-palette-preview';
  const root = document.querySelector('.palette');
  const current = root.querySelector('#palette-current');
  const list = root.querySelector('#palette-list');
  const swatches = colors => '<span class="samples" aria-hidden="true">' +
    colors.split(' ').map(hex => '<i style="background:#'+hex+'" title="#'+hex+'"></i>').join('')+'</span>';
  let index = themes.findIndex(([id]) => id === 'sf26v3');
  try {
    const stored = sessionStorage.getItem(key);
    const found = themes.findIndex(([id]) => id === stored);
    if (found >= 0) index = found;
  } catch {}
  function toggle(open) {
    current.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
  }
  function apply(i) {
    index = (i + themes.length) % themes.length;
    const [id,label,name,colors] = themes[index];
    document.documentElement.dataset.palette = id;
    document.dispatchEvent(new Event("kit-theme"));
    current.innerHTML = swatches(colors)+'<span>'+label+'</span>';
    current.setAttribute('aria-label',name+' 색상 선택');
    for (const option of list.children) option.setAttribute('aria-pressed',String(option.dataset.theme===id));
    try { sessionStorage.setItem(key,id); } catch {}
  }
  themes.forEach(([id,label,name,colors],i) => {
    const option = document.createElement('button');
    option.type = 'button';
    option.dataset.theme = id;
    option.innerHTML = swatches(colors)+'<span>'+name+'</span>';
    option.onclick = () => { apply(i); toggle(false); current.focus({preventScroll:true}); };
    list.append(option);
  });
  root.querySelectorAll('[data-step]').forEach(button => {
    button.onclick = () => { toggle(false); apply(index+Number(button.dataset.step)); };
  });
  current.onclick = () => toggle(list.hidden);
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'){toggle(false);current.focus({preventScroll:true});}
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      apply(index+(e.key==='ArrowLeft'?-1:1));
    }
  });
  document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))toggle(false)});
  root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))toggle(false)});
  const url = new URL(location.href);
  const preview = themes.findIndex(([id]) => id === url.searchParams.get("palette"));
  if (preview >= 0) {
    index = preview;
    url.searchParams.delete("palette");
    history.replaceState(history.state, "", url);
  }
  apply(index);
})();
