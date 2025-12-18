// 6B34_SBA.js
(function(){
  const $ = id => document.getElementById(id);
  let allPlayers = [] // {name, school, isSeed}
  let currentRound = [] // array of pairs [p1, p2]
  let roundNumber = 1

  function clearChildren(el){ while(el.firstChild) el.removeChild(el.firstChild) }

  function createSchoolInputs(n){
    const container = $('schoolsContainer')
    clearChildren(container)
    for(let i=0;i<n;i++){
      const card = document.createElement('div')
      card.className='card'
      card.style.padding='10px'
      card.innerHTML = `
        <label>第 ${i+1} 所學校名稱</label>
        <input type="text" class="school-name" placeholder="學校名稱" />
        <label>派出選手數量 (0-2)</label>
        <select class="player-count">
          <option value="0">0</option>
          <option value="1">1</option>
          <option value="2">2</option>
        </select>
        <div class="players"></div>
      `
      container.appendChild(card)
      const select = card.querySelector('.player-count')
      const playersDiv = card.querySelector('.players')
      select.addEventListener('change', ()=>{
        buildPlayerInputs(playersDiv, select.value)
      })
    }
  }

  function buildPlayerInputs(container, count){
    clearChildren(container)
    for(let i=0;i<count;i++){
      const row = document.createElement('div')
      row.className='player-row'
      row.innerHTML = `
        <input type="text" class="player-name" placeholder="選手姓名" />
        <label style="margin:0"><input type="checkbox" class="seed"> 種子</label>
      `
      container.appendChild(row)
    }
  }

  function collectPlayersFromForm(){
    const schoolCards = document.querySelectorAll('#schoolsContainer .card')
    const players = []
    for(const card of schoolCards){
      const schoolName = card.querySelector('.school-name').value.trim()
      if(!schoolName) throw new Error('請確保每所學校都有名稱。')
      const playerCount = parseInt(card.querySelector('.player-count').value)
      const playerRows = card.querySelectorAll('.player-row')
      if(playerRows.length !== playerCount) throw new Error('請輸入所有選手資訊。')
      for(const [idx, row] of Array.from(playerRows).entries()){
        const playerName = row.querySelector('.player-name').value.trim()
        if(!playerName) throw new Error('請確保所有選手都有姓名。')
        const isSeed = row.querySelector('.seed').checked
        players.push({name:playerName, school:schoolName, isSeed: isSeed})
      }
    }
    return players
  }

  function nextPowerOfTwo(n){
    let m=1
    while(m<n) m*=2
    return m
  }

  function shuffleArray(a){
    for(let i=a.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1))
      const tmp = a[i]; a[i]=a[j]; a[j]=tmp
    }
  }

  function attemptDraw(players){
    // shuffle & pair, ensure no seed vs seed in first round
    const maxAttempts = 200
    const pool = players.slice()
    for(let attempt=0; attempt<maxAttempts; attempt++){
      shuffleArray(pool)
      const pairs = []
      let ok = true
      for(let i=0;i<pool.length;i+=2){
        const p1 = pool[i]
        const p2 = pool[i+1]
        pairs.push([p1,p2])
        if(p1 && p2 && p1.isSeed && p2.isSeed){ ok=false; break }
      }
      if(ok) return pairs
    }
    // fallback: just pair after max attempts
    const pairs = []
    for(let i=0;i<pool.length;i+=2) pairs.push([pool[i], pool[i+1]])
    return pairs
  }

  function renderRound(roundMatches, roundIdx){
    const container = $('roundsContainer')
    const roundDiv = document.createElement('div')
    roundDiv.className='card'
    roundDiv.innerHTML = `<h3 class="round-title">第 ${roundIdx} 輪（共 ${roundMatches.length} 場）</h3>`
    for(const [matchIndex, [p1,p2]] of roundMatches.entries()){
      const matchDiv = document.createElement('div')
      matchDiv.className='match'
      const id1 = `r${roundIdx}m${matchIndex}p1`
      const id2 = `r${roundIdx}m${matchIndex}p2`
      const name1 = p1 ? `${p1.name}（${p1.school}${p1.isSeed?'，種子':''}）` : '輪空'
      const name2 = p2 ? `${p2.name}（${p2.school}${p2.isSeed?'，種子':''}）` : '輪空'
      matchDiv.innerHTML = `
        <div><strong>比賽 ${matchIndex+1}</strong></div>
        <div style="display:flex;gap:12px;align-items:center;margin-top:6px">
          <label><input type="radio" name="${id1}_${id2}" value="1" ${p1 && !p2 ? 'checked' : ''}> ${name1}</label>
          <label><input type="radio" name="${id1}_${id2}" value="2" ${p2 && !p1 ? 'checked' : ''}> ${name2}</label>
        </div>
      `
      roundDiv.appendChild(matchDiv)
      // auto select radio for byes
      if(!p1 && p2){
        matchDiv.querySelector('input[value="2"]').checked = true
      }
      if(p1 && !p2){
        matchDiv.querySelector('input[value="1"]').checked = true
      }
    }
    container.appendChild(roundDiv)
  }

  function renderBracket(){
    const container = $('roundsContainer')
    clearChildren(container)
    renderRound(currentRound, roundNumber)
  }

  function advanceRound(){
    // read selections and compute winners
    const winners = []
    for(const [matchIndex, [p1,p2]] of currentRound.entries()){
      // find the corresponding radio inputs
      const name = `r${roundNumber}m${matchIndex}p1_r${roundNumber}m${matchIndex}p2`
      // simpler: query within roundsContainer for that match
      const matchSelector = `#roundsContainer .card:nth-child(1) .match:nth-child(${matchIndex+2})`
      const matchEl = document.querySelector(matchSelector)
      if(!matchEl){
        // try more robust: look for radio inputs in order
        const radios = document.querySelectorAll(`#roundsContainer .card .match:nth-child(${matchIndex+2}) input[type=radio]`)
        const checked = Array.from(radios).find(r=>r.checked)
        if(checked){
          winners.push( checked.value==='1' ? p1 : p2 )
        } else {
          // if nothing selected, pick p1 if exists else p2
          winners.push(p1 || p2)
        }
      } else {
        const radios = matchEl.querySelectorAll('input[type=radio]')
        const checked = Array.from(radios).find(r=>r.checked)
        if(checked){ winners.push( checked.value==='1' ? p1 : p2 ) }
        else { winners.push(p1 || p2) }
      }
    }

    // form next round
    const nextRound = []
    for(let i=0;i<winners.length;i+=2){
      if(i+1 < winners.length) nextRound.push([winners[i], winners[i+1]])
      else nextRound.push([winners[i], null])
    }

    // if nextRound length == 1 and pair contains single player -> champion
    if(nextRound.length===1){
      const champ = nextRound[0][0] || nextRound[0][1]
      if(champ){
        $('championArea').innerHTML = `<div class="card center"><div class="winner">冠軍：${champ.name}（${champ.school}）</div></div>`
      }
      // remove rounds and show final
      roundNumber++
      currentRound = nextRound
      renderBracket()
      $('advanceRoundBtn').disabled = true
      $('autoAdvanceBtn').disabled = true
      return
    }

    roundNumber++
    currentRound = nextRound
    renderBracket()
  }

  function autoAdvanceAll(){
    // Randomly pick winners until champion
    while(currentRound.length >= 1){
      const winners = []
      for(const [p1,p2] of currentRound){
        if(!p1) winners.push(p2)
        else if(!p2) winners.push(p1)
        else winners.push(Math.random()<0.5? p1 : p2)
      }
      const nextRound = []
      for(let i=0;i<winners.length;i+=2){
        if(i+1<winners.length) nextRound.push([winners[i], winners[i+1]])
        else nextRound.push([winners[i], null])
      }
      if(nextRound.length===1){
        const champ = nextRound[0][0] || nextRound[0][1]
        if(champ) $('championArea').innerHTML = `<div class="card center"><div class="winner">冠軍：${champ.name}（${champ.school}）</div></div>`
        currentRound = nextRound
        renderBracket()
        $('advanceRoundBtn').disabled = true
        $('autoAdvanceBtn').disabled = true
        break
      }
      roundNumber++
      currentRound = nextRound
      renderBracket()
    }
  }

  function downloadResults(){
    let text = '校際中國象棋比賽 結果\n'
    const champEl = document.querySelector('#championArea .winner')
    if(champEl) text += champEl.textContent + '\n'
    else text += '尚未產生冠軍\n'
    const blob = new Blob([text], {type:'text/plain;charset=utf-8'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sba_results.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  // --- events ---
  $('createSchoolsBtn').addEventListener('click', ()=>{
    const n = parseInt($('schoolCount').value)
    if(!n || n<1) return alert('請輸入有效的學校數量（至少 1）。')
    createSchoolInputs(n)
  })

  $('resetBtn').addEventListener('click', ()=>{
    $('schoolCount').value=''
    clearChildren($('schoolsContainer'))
    $('bracketCard').style.display='none'
    $('roundsContainer').innerHTML=''
    $('championArea').innerHTML=''
    $('advanceRoundBtn').disabled=false
    $('autoAdvanceBtn').disabled=false
    allPlayers=[]; currentRound=[]; roundNumber=1
  })

  $('generateBracketBtn').addEventListener('click', ()=>{
    try{
      const players = collectPlayersFromForm()
      if(players.length<1) return alert('請至少輸入一位選手。')
      // compute byes to next power of two
      const total = players.length
      const m = nextPowerOfTwo(total)
      const byesNeeded = m - total
      for(let i=0;i<byesNeeded;i++) players.push(null)
      // attempt draw avoiding seed-vs-seed in first round
      currentRound = attemptDraw(players)
      roundNumber = 1
      allPlayers = players
      $('bracketCard').style.display='block'
      renderBracket()
    }catch(err){ alert(err.message) }
  })

  $('advanceRoundBtn').addEventListener('click', ()=>{ advanceRound() })
  $('autoAdvanceBtn').addEventListener('click', ()=>{ autoAdvanceAll() })
  $('downloadBtn').addEventListener('click', ()=>{ downloadResults() })

})();