// ───────── about this reef: what is known of the real place, one click away ─────────
// Opened from the place name in the HUD and from the reef's card on the map. Every claim carries its source.
const ABOUT = {
  'red-sea': { h: 'Corals that stand the heat', p: ['The north of the Red Sea warms up as much as other seas, but its corals live well below their limit.', 'A 2018 study looked back over 30 years: heat that bleaches reefs elsewhere had not caused mass bleaching here. Its authors call the area a refuge for coral.'],
    game: 'Many hot summers, and corals that take more heat before turning white.', src: [['Osman et al. 2018, Global Change Biology', 'https://repository.essex.ac.uk/22761/']] },
  'jamaica': { h: 'From coral to algae', p: ['In the late 1970s, living coral covered more than half of the reefs studied here. By 1994 it was under 5%, and algae had taken its place.', 'A hurricane broke the coral in 1980. Then a disease killed the sea urchins that ate the algae, on reefs already short of fish.'],
    game: 'Little coral, and algae on almost every plot. Clearing comes first.', src: [['Hughes 1994, Science', 'https://researchonline.jcu.edu.au/26506/']] },
  'great-barrier-reef': { h: 'Half the coral in 27 years', p: ['Between 1985 and 2012, coral cover fell from 28% to 14%. Cyclones caused about half of the loss, crown-of-thorns starfish 42% and bleaching 10%.', 'The far north held on, and the study found that reefs can grow back when they get a rest.'],
    game: 'Plenty of coral to start with, and cyclones, starfish and heat that come often.', src: [['De’ath et al. 2012, PNAS', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3497744/']] },
};
function fillAbout(id) {
  const l = LEVELS[id], a = ABOUT[id], look = LOOKS[id]; if (!l) return false;
  const n = (v) => Math.round(v), link = ([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  $('aboutBody').innerHTML = `<small style="color:${look.accent}">${l.name} · ${look.where}</small><h1 id="aboutT">${a.h}</h1>
    ${a.p.map((t) => `<p>${t}</p>`).join('')}
    <dl class="afacts"><div><dt>Coral</dt><dd>${n(l.facts.coral)}%</dd></div><div><dt>Algae</dt><dd>${n(l.facts.algae)}%</dd></div><div><dt>Summer water</dt><dd>${l.facts.summer.toFixed(1)} °C</dd></div></dl>
    <p class="anote">Averages of ${l.facts.surveys} Reef Check surveys at ${l.facts.sites} sites, ${l.facts.years[0]}–${l.facts.years[1]}.</p>
    <p class="agame"><b>In the game</b> ${a.game}</p>
    <p class="anote">Source: ${a.src.map(link).join(' · ')}</p>`;
  return true;
}
{ const open = $('reefWhere').onclick; $('reefWhere').onclick = (e) => { if (reef && fillAbout(Object.keys(LEVELS).find((k) => LEVELS[k] === reef.level))) open(e); }; }      // ui.js pauses the game while it is open
$('aboutMap').onclick = () => { if (fillAbout(chosen)) $('aboutDlg').showModal(); };
