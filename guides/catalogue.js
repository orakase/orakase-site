(() => {
  'use strict';
  const en=document.documentElement.lang==='en';
  const locale=en?'en-US':'ko-KR';
  const search=document.querySelector('#catalogue-search');
  const select=document.querySelector('#catalogue-category');
  const status=document.querySelector('#catalogue-status');
  if(!search||!select||!status)return;
  const groups=[...document.querySelectorAll('[data-catalogue-group]')];
  const normalize=value=>value.normalize('NFKC').toLowerCase().replace(/[\s,]/g,'');
  const sharedTerms=new Map(groups.map(group=>[group.id,normalize([...group.querySelectorAll('[data-shared-search]')].map(node=>node.textContent).join(' '))]));
  const gradeRewards=new Map([...document.querySelectorAll('[data-reward-grade]')].map(node=>[node.dataset.rewardGrade,en?`${node.dataset.rewardStars} shop stars on confirmation`:`확정 시 상점 별 ${node.dataset.rewardStars}`]));
  const entries=new Map(groups.map(group=>[group.id,[...group.querySelectorAll('.catalogue-entry')].map(card=>{
    const grade=card.querySelector('[data-alien-grade]')?.dataset.alienGrade;
    return {card,text:normalize(card.textContent+' '+(gradeRewards.get(grade)||''))};
  })]));
  const params=new URLSearchParams(location.search);
  if(params.has('q'))search.value=params.get('q');
  if([...select.options].some(option=>option.value===params.get('category')))select.value=params.get('category');
  const expanded=new Set();
  let timer=0;
  function apply(){
    const query=normalize(search.value);let matches=0,shown=0;
    for(const group of groups){
      const eligible=select.value==='all'||select.value===group.id;
      const found=eligible?entries.get(group.id).filter(item=>!query||item.text.includes(query)||sharedTerms.get(group.id).includes(query)):[];
      const limit=expanded.has(group.id)?Infinity:(query?24:12);
      const visible=new Set(found.slice(0,limit).map(item=>item.card));
      for(const item of entries.get(group.id))item.card.hidden=!visible.has(item.card);
      group.hidden=found.length===0;
      const more=group.querySelector('[data-show-more]');
      more.hidden=found.length<=(query?24:12);
      more.textContent=expanded.has(group.id)?(en?`Show first ${query?24:12}`:`처음 ${query?24:12}개만 보기`):(en?`Show all ${found.length.toLocaleString(locale)}`:`${found.length.toLocaleString(locale)}개 모두 보기`);
      group.querySelector('[data-group-status]').textContent=en?`${Math.min(found.length,limit).toLocaleString(locale)} of ${found.length.toLocaleString(locale)} shown`:`${Math.min(found.length,limit).toLocaleString(locale)} / ${found.length.toLocaleString(locale)}개 표시`;
      matches+=found.length;shown+=visible.size;
    }
    document.querySelector('#catalogue-empty').hidden=matches!==0;
    status.textContent=en?(query?`${matches.toLocaleString(locale)} ${matches===1?"result":"results"} · ${shown.toLocaleString(locale)} shown`:`${select.options[select.selectedIndex].text} · ${shown.toLocaleString(locale)} of ${matches.toLocaleString(locale)} shown`):query?`검색 결과 ${matches.toLocaleString(locale)}개 · ${shown.toLocaleString(locale)}개 표시`:`${select.options[select.selectedIndex].text} · ${shown.toLocaleString(locale)} / ${matches.toLocaleString(locale)}개 표시`;
    const url=new URL(location.href);
    if(search.value)url.searchParams.set('q',search.value);else url.searchParams.delete('q');
    if(select.value!=='all'||search.value)url.searchParams.set('category',select.value);else url.searchParams.delete('category');
    history.replaceState(null,'',url);
    window.dispatchEvent(new Event('orakase:cataloguechange'));
    for(const link of document.querySelectorAll('[data-category-link]')){
      const current=link.hash.slice(1)===select.value;
      if(current)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');
    }
  }
  function fromHash(){
    const id=location.hash.slice(1);
    if(groups.some(group=>group.id===id)){select.value=id;apply();}
  }
  for(const link of document.querySelectorAll('[data-category-link]'))link.addEventListener('click',()=>{select.value=link.hash.slice(1);search.value='';expanded.clear();apply();});
  for(const group of groups)group.querySelector('[data-show-more]').addEventListener('click',()=>{if(expanded.has(group.id))expanded.delete(group.id);else expanded.add(group.id);apply();});
  search.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>{select.value='all';expanded.clear();apply();},120);});
  select.addEventListener('change',()=>{clearTimeout(timer);expanded.clear();apply();});
  document.querySelector('#catalogue-clear').addEventListener('click',()=>{clearTimeout(timer);search.value='';expanded.clear();apply();search.focus();});
  window.addEventListener('hashchange',fromHash);
  if(!params.has('category')&&!params.has('q'))fromHash();apply();
})();
