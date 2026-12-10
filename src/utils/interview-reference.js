const fs = require('fs');
const path = require('path');
const filename = path.resolve(process.env.INTERVIEW_REFERENCE_FILE || path.join(__dirname, '../../知识库/面试速查.md'));
const stop = new Set('what how why when tell about your you the and for have with would could did are from was that does work working give example experience through me of to in on as is do a an my at us it this they their them explain describe which some one something there'.split(' '));
const groups = [
    /\b(influencers?|creators?|tiktok|tik tok)\b|达人/gi,
    /\b(tenders?|bids?|bidding|rfps?)\b|招投标|投标/gi,
    /\b(pre-sales|presales|pre sales|shenhao)\b|售前|申昊/gi,
    /\b(shoppers?|e-?commerce|online stores?|retailers?)\b|电商/gi,
    /\b(slow|latency|loading|load time)\b|加载慢|延迟/gi,
    /\b(non-technical|nontechnical|plain english|without jargon)\b|非技术/gi,
];
function tokens(text) {
    let normalized = text.toLowerCase();
    groups.forEach((g,i) => { normalized = normalized.replace(g, word => word+' alias'+i+' '); });
    const words = normalized.match(/[a-z0-9]+|[\u4e00-\u9fff]+/g) || [];
    return new Set(words.flatMap(w => {
        if (/^[\u4e00-\u9fff]/.test(w)) return Array.from({length:w.length-1},(_,i)=>w.slice(i,i+2));
        return stop.has(w) ? [] : [w.replace(/s$/, '')];
    }));
}
let stamp, cards, rarity;
function load() {
    const time = fs.statSync(filename).mtimeMs;
    if (stamp === time) return;
    cards = fs.readFileSync(filename,'utf8').split(/^#{2,3} /m)
        .filter(s => /^[FQ]\d\d /.test(s)).map(section => {
            const [title,...lines] = section.trim().split(/\r?\n/);
            const body = lines.filter(Boolean);
            return {title,body,heading:tokens(title+' '+(title[0]==='Q'?body[0]:'')),all:tokens(body.join(' '))};
        });
    const counts = new Map();
    for (const c of cards) for (const t of new Set([...c.heading,...c.all])) counts.set(t,(counts.get(t)||0)+1);
    rarity = new Map([...counts].map(([t,n])=>[t,Math.log((cards.length+1)/(n+0.5))]));
    stamp = time;
}
module.exports = function retrieve(question, previousQuestion='') {
    try {
        load();
        const query = tokens(question);
        const followup = /\b(that|those|they|them|it|there|this case|your example|tell me more|what happened next)\b|刚才|当时|具体呢|这个|那个/i.test(question);
        const prior = followup ? tokens(previousQuestion) : new Set();
        function score(c,terms) {
            let total=0;
            for(const t of terms) total+=(rarity.get(t)||0)*(c.heading.has(t)?3:c.all.has(t)?1:0);
            return total;
        }
        const ranked = cards.map(c=>({c,s:score(c,query)+0.45*score(c,prior)}))
            .filter(r=>r.s>=3).sort((a,b)=>b.s-a.s);
        if(!ranked.length) return '';
        const selected = ranked.filter(r=>r.s>=ranked[0].s*0.35).slice(0,3);
        return selected.map(({c})=>{
            if(c.title[0]==='F') return 'Resume evidence: '+c.body.join(' ');
            const english=c.body.find(line=>/^EN\s/.test(line));
            const cues=c.body.find(line=>/^记忆词/.test(line));
            return 'Practice material (ideas only): '+[cues,english].filter(Boolean).join(' ');
        }).join('\n');
    } catch(error) { console.warn('Interview reference unavailable:',error.message);return ''; }
};
