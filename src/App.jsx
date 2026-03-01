import { useState, useRef, useEffect } from "react";

// ── Animated Counter ──
function AnimNum({ value, prefix="", suffix="", decimals=0, duration=1000 }) {
  const [d,setD]=useState(0); const ref=useRef();
  useEffect(()=>{
    const num=parseFloat(value)||0; let start=null;
    const go=ts=>{if(!start)start=ts;const p=Math.min((ts-start)/duration,1);setD(num*(1-Math.pow(1-p,4)));if(p<1)ref.current=requestAnimationFrame(go);};
    ref.current=requestAnimationFrame(go); return()=>cancelAnimationFrame(ref.current);
  },[value,duration]);
  return <>{prefix}{d.toFixed(decimals)}{suffix}</>;
}

// ── Breathing Sigma Gauge ──
function SigmaGauge({ sigma, size=190 }) {
  const r=(size-24)/2, cx=size/2, cy=size/2, circ=2*Math.PI*r;
  const arc=circ*0.75;
  const [fill, setFill]=useState(0);
  useEffect(()=>{setTimeout(()=>setFill(Math.min(sigma/6,1)*arc),200);},[sigma]);
  const color=sigma>=4.5?"#00FFB2":sigma>=3.5?"#F59E0B":sigma>=2?"#FF6B6B":"#EF4444";
  return (
    <div style={{position:"relative",width:size,height:size,margin:"0 auto"}}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <filter id="gaugeGlow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EF4444"/><stop offset="33%" stopColor="#F59E0B"/><stop offset="66%" stopColor="#00C896"/><stop offset="100%" stopColor="#00FFB2"/>
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="8" strokeDasharray={`${arc} ${circ-arc}`} strokeDashoffset={-circ*0.125} strokeLinecap="round"/>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="url(#gaugeGrad)" strokeWidth="8"
          strokeDasharray={`${fill} ${circ-fill}`} strokeDashoffset={-circ*0.125} strokeLinecap="round"
          filter="url(#gaugeGlow)"
          style={{transition:"stroke-dasharray 2s cubic-bezier(0.16,1,0.3,1)"}}/>
        {/* Animated pulse ring */}
        <circle cx={cx} cy={cy} r={r+8} fill="none" stroke={color} strokeWidth="1" opacity="0.15" style={{animation:"gaugePulse 3s ease-in-out infinite"}}/>
        <text x={cx} y={cy-14} textAnchor="middle" fill={color} fontSize="40" fontWeight="800" fontFamily="'Syne',sans-serif" filter="url(#gaugeGlow)">{sigma.toFixed(1)}</text>
        <text x={cx} y={cy+6} textAnchor="middle" fill="rgba(226,237,245,0.55)" fontSize="10" fontFamily="monospace" letterSpacing="0.2em">SIGMA</text>
        <text x={cx} y={cy+24} textAnchor="middle" fill="rgba(226,237,245,0.4)" fontSize="9" fontFamily="monospace" letterSpacing="0.15em">
          {sigma>=4.5?"WORLD CLASS":sigma>=3.5?"COMPETITIVE":sigma>=2?"NEEDS WORK":"CRITICAL"}
        </text>
      </svg>
    </div>
  );
}

// ── Typewriter with cursor ──
function TypeWriter({ text, speed=10 }) {
  const [shown,setShown]=useState(""); const idx=useRef(0);
  useEffect(()=>{
    setShown("");idx.current=0;
    const iv=setInterval(()=>{if(idx.current<text.length){setShown(text.slice(0,idx.current+1));idx.current++;}else clearInterval(iv);},speed);
    return()=>clearInterval(iv);
  },[text,speed]);
  return <>{shown}<span style={{opacity:shown.length<text.length?1:0,animation:"cursorBlink 0.8s step-end infinite"}}>▊</span></>;
}

// ── Animated step loading ──
function LoadingSteps() {
  const [step,setStep]=useState(0);
  useEffect(()=>{const iv=setInterval(()=>setStep(s=>(s+1)%4),800);return()=>clearInterval(iv);},[]);
  const steps=["Mapping funnel topology","Calculating sigma levels","Identifying bottlenecks","Generating DMAIC playbook"];
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:24,padding:"48px 24px"}}>
      <div style={{position:"relative",width:56,height:56}}>
        <div style={{position:"absolute",inset:0,border:"3px solid rgba(0,200,150,0.1)",borderTopColor:"#00C896",borderRadius:"50%",animation:"spin 0.9s linear infinite"}}/>
        <div style={{position:"absolute",inset:6,border:"2px solid rgba(0,200,150,0.05)",borderBottomColor:"rgba(0,200,150,0.3)",borderRadius:"50%",animation:"spin 1.4s linear infinite reverse"}}/>
      </div>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:12}}>
        {steps.map((s,i)=>(
          <div key={s} style={{fontFamily:"'DM Mono',monospace",fontSize:11,letterSpacing:"0.08em",color:i===step?"#00C896":"rgba(226,237,245,0.25)",transition:"all 0.4s",transform:i===step?"scale(1.05)":"scale(1)"}}>
            {i===step?"▸ ":""}{s}{i===step?"...":""}
          </div>
        ))}
      </div>
    </div>
  );
}

const phaseColors = {
  DEFINE:{border:"#3B82F6",label:"#60A5FA",bg:"rgba(59,130,246,0.06)"},
  MEASURE:{border:"#8B5CF6",label:"#A78BFA",bg:"rgba(139,92,246,0.06)"},
  ANALYZE:{border:"#F59E0B",label:"#FCD34D",bg:"rgba(245,158,11,0.06)"},
  IMPROVE:{border:"#10B981",label:"#34D399",bg:"rgba(16,185,129,0.06)"},
  CONTROL:{border:"#EC4899",label:"#F472B6",bg:"rgba(236,72,153,0.06)"},
};
const phaseIcons={DEFINE:"🎯",MEASURE:"📏",ANALYZE:"🔍",IMPROVE:"🚀",CONTROL:"🛡️"};

function calcSigma(dpmo){if(dpmo<=3.4)return 6;if(dpmo<=233)return 5;if(dpmo<=6210)return 4;if(dpmo<=66807)return 3;if(dpmo<=308537)return 2;return 1;}
function sigmaColor(s){return s>=4.5?"#00FFB2":s>=3.5?"#F59E0B":"#EF4444";}

function parseDMAIC(text) {
  const phases=["DEFINE","MEASURE","ANALYZE","IMPROVE","CONTROL"],result={};
  phases.forEach((p,i)=>{const nx=phases[i+1];const rx=new RegExp(`${p}:?\\s*([\\s\\S]*?)(?=${nx}:|$)`,"i");const m=text.match(rx);result[p]=m?m[1].trim():"";});
  return result;
}

export default function RevOpsAnalyzer() {
  const [inputs,setInputs]=useState({company:"",industry:"",leads:"",mqls:"",sqls:"",opportunities:"",closed:"",avgDeal:"",churn:"",cac:"",cycleLength:"",nps:""});
  const [result,setResult]=useState(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState(null);
  const [tab,setTab]=useState("overview");
  const [mounted,setMounted]=useState(false);
  const resultRef=useRef(null);

  useEffect(()=>{setTimeout(()=>setMounted(true),50);},[]);
  const set=k=>e=>setInputs(p=>({...p,[k]:e.target.value}));
  const n=k=>parseFloat(inputs[k])||0;

  function calcMetrics() {
    const leads=n("leads"),mqls=n("mqls"),sqls=n("sqls"),opps=n("opportunities"),closed=n("closed");
    const avgDeal=n("avgDeal"),churn=n("churn"),cac=n("cac"),cycleLength=n("cycleLength"),nps=n("nps");
    const leadToMQL=leads>0?(mqls/leads)*100:0, mqlToSQL=mqls>0?(sqls/mqls)*100:0;
    const sqlToOpp=sqls>0?(opps/sqls)*100:0, oppToClose=opps>0?(closed/opps)*100:0;
    const overallConv=leads>0?(closed/leads)*100:0, revenue=closed*avgDeal;
    const ltv=avgDeal*(churn>0?1/(churn/100):10), ltvCac=cac>0?ltv/cac:0;
    const dpmo=leads>0?((leads-closed)/leads)*1000000:999999, sigma=calcSigma(dpmo);
    const funnel=[
      {label:"Leads",value:leads,pct:100},{label:"MQLs",value:mqls,pct:leadToMQL},
      {label:"SQLs",value:sqls,pct:leads>0?(sqls/leads)*100:0},{label:"Opportunities",value:opps,pct:leads>0?(opps/leads)*100:0},
      {label:"Closed Won",value:closed,pct:overallConv},
    ];
    return{leadToMQL,mqlToSQL,sqlToOpp,oppToClose,overallConv,revenue,ltv,ltvCac,dpmo,sigma,funnel,leads,mqls,sqls,opps,closed,avgDeal,churn,cac,cycleLength,nps};
  }

  async function analyze() {
    setLoading(true);setError(null);setResult(null);
    const m=calcMetrics();
    const prompt=`You are a senior Revenue Operations consultant and Six Sigma Black Belt analyzing a SaaS company's GTM performance.\n\nCompany: ${inputs.company||"SaaS Company"} | Industry: ${inputs.industry||"Software"}\n\nFUNNEL DATA:\n- Leads: ${m.leads} → MQLs: ${m.mqls} (${m.leadToMQL.toFixed(1)}%) → SQLs: ${m.sqls} (${m.mqlToSQL.toFixed(1)}% of MQL) → Opportunities: ${m.opps} (${m.sqlToOpp.toFixed(1)}% of SQL) → Closed Won: ${m.closed} (${m.oppToClose.toFixed(1)}% of Opp)\n- Overall funnel conversion: ${m.overallConv.toFixed(2)}%\n- Avg Deal Size: $${m.avgDeal.toLocaleString()} | Projected Revenue: $${m.revenue.toLocaleString()}\n- Monthly Churn: ${m.churn}% | CAC: $${m.cac} | Sales Cycle: ${m.cycleLength} days | NPS: ${m.nps}\n- LTV:CAC Ratio: ${m.ltvCac.toFixed(1)}x\n- Sigma Level: ${m.sigma.toFixed(1)}σ (DPMO: ${Math.round(m.dpmo).toLocaleString()})\n\nProvide a precise, data-driven DMAIC analysis. Be specific, use numbers, reference Six Sigma benchmarks, and give actionable HubSpot CRM-specific recommendations. Format your response EXACTLY as:\n\nDEFINE: [2-3 sentences identifying the primary business problem based on the data]\n\nMEASURE: [2-3 sentences interpreting the sigma level, DPMO, and which funnel stage is the biggest leak]\n\nANALYZE: [2-3 sentences identifying root causes using the conversion rate data, LTV:CAC, and cycle length]\n\nIMPROVE: [3-4 specific, numbered HubSpot/RevOps actions to improve the weakest stage and key metrics]\n\nCONTROL: [2-3 sentences on KPIs, HubSpot dashboards, and control charts to maintain gains]\n\nBe direct, expert-level, and specific. No fluff.`;
    try {
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:prompt}]})});
      const data=await res.json();
      const text=data.content?.find(b=>b.type==="text")?.text||"";
      setResult({metrics:m,dmaic:parseDMAIC(text),raw:text});
      setTimeout(()=>resultRef.current?.scrollIntoView({behavior:"smooth",block:"start"}),100);
    } catch(e){setError("Analysis failed. Check your connection and try again.");} finally{setLoading(false);}
  }

  const canAnalyze=inputs.leads&&inputs.closed;
  const fields=[
    {k:"company",label:"Company Name",ph:"Acme Corp",t:"text"},{k:"industry",label:"Industry",ph:"SaaS / Fintech / HR Tech...",t:"text"},
    {k:"leads",label:"Total Leads (monthly)",ph:"1000",t:"number"},{k:"mqls",label:"MQLs",ph:"200",t:"number"},
    {k:"sqls",label:"SQLs",ph:"80",t:"number"},{k:"opportunities",label:"Opportunities",ph:"40",t:"number"},
    {k:"closed",label:"Closed Won",ph:"12",t:"number"},{k:"avgDeal",label:"Avg Deal Size ($)",ph:"15000",t:"number"},
    {k:"churn",label:"Monthly Churn (%)",ph:"2.5",t:"number"},{k:"cac",label:"Customer CAC ($)",ph:"8000",t:"number"},
    {k:"cycleLength",label:"Avg Sales Cycle (days)",ph:"45",t:"number"},{k:"nps",label:"NPS Score",ph:"32",t:"number"},
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=Syne:wght@400;500;600;700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}body{background:#040810;}

        @keyframes cursorBlink{0%,100%{opacity:1;}50%{opacity:0;}}
        @keyframes spin{to{transform:rotate(360deg);}}
        @keyframes gaugePulse{0%,100%{r:inherit;opacity:0.15;}50%{opacity:0.05;}}
        @keyframes gradSlide{0%{background-position:0% 50%;}100%{background-position:400% 50%;}}
        @keyframes blobDrift1{0%,100%{transform:translate(0,0) scale(1) rotate(0deg);}33%{transform:translate(50px,-40px) scale(1.15) rotate(3deg);}66%{transform:translate(-30px,50px) scale(0.9) rotate(-2deg);}}
        @keyframes blobDrift2{0%,100%{transform:translate(0,0) scale(1);}50%{transform:translate(-60px,40px) scale(1.2);}}
        @keyframes slideUp{from{opacity:0;transform:translateY(24px) scale(0.98);}to{opacity:1;transform:translateY(0) scale(1);}}
        @keyframes slideRight{from{opacity:0;transform:translateX(-30px);}to{opacity:1;transform:translateX(0);}}

        .app{min-height:100vh;background:#040810;font-family:'Syne',sans-serif;color:#E2EDF5;position:relative;overflow-x:hidden;}
        .app::before{content:'';position:fixed;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,#00C896,#3B82F6,#8B5CF6,#EC4899,#00C896);background-size:400% 100%;animation:gradSlide 4s linear infinite;z-index:200;}

        /* ── Morphing blobs ── */
        .morph{position:fixed;border-radius:50%;filter:blur(90px);pointer-events:none;z-index:0;}
        .m1{width:600px;height:600px;background:rgba(0,200,150,0.06);top:-200px;right:-200px;animation:blobDrift1 14s ease-in-out infinite;}
        .m2{width:450px;height:450px;background:rgba(99,102,241,0.04);bottom:-150px;left:-150px;animation:blobDrift2 18s ease-in-out infinite;}
        .m3{width:350px;height:350px;background:rgba(236,72,153,0.03);top:50%;left:40%;animation:blobDrift1 11s ease-in-out infinite reverse;}

        /* ── Grid overlay ── */
        .grid-bg{position:fixed;inset:0;background-image:linear-gradient(rgba(0,200,150,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(0,200,150,0.02) 1px,transparent 1px);background-size:52px 52px;pointer-events:none;z-index:0;}

        .container{max-width:1100px;margin:0 auto;padding:48px 24px;position:relative;z-index:1;}

        .header{margin-bottom:52px;}
        .badge{display:inline-flex;align-items:center;gap:8px;background:rgba(0,200,150,0.06);border:1px solid rgba(0,200,150,0.15);border-radius:20px;padding:7px 16px;font-family:'DM Mono',monospace;font-size:10px;color:#00C896;letter-spacing:0.15em;text-transform:uppercase;margin-bottom:24px;}
        .dot{width:6px;height:6px;border-radius:50%;background:#00C896;box-shadow:0 0 8px rgba(0,200,150,0.5);animation:livePulse 1.5s ease-in-out infinite;}
        @keyframes livePulse{0%,100%{opacity:1;box-shadow:0 0 8px rgba(0,200,150,0.5);}50%{opacity:0.2;box-shadow:0 0 2px rgba(0,200,150,0.1);}}

        h1{font-size:clamp(32px,4.5vw,50px);font-weight:800;letter-spacing:-0.03em;line-height:1.05;color:#F0F8FF;margin-bottom:16px;}
        h1 span{background:linear-gradient(135deg,#00C896,#00FFB2);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
        .subtitle{font-family:'DM Mono',monospace;font-size:13px;color:rgba(226,237,245,0.55);letter-spacing:0.02em;line-height:1.7;}

        /* ── Glass cards ── */
        .card{background:rgba(255,255,255,0.015);border:1px solid rgba(255,255,255,0.06);border-radius:18px;padding:36px;margin-bottom:20px;backdrop-filter:blur(4px);transition:all 0.3s;position:relative;overflow:hidden;}
        .card::before{content:'';position:absolute;inset:-1px;border-radius:18px;padding:1px;background:conic-gradient(from var(--angle,0deg),transparent 40%,rgba(0,200,150,0.3) 50%,transparent 60%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity 0.4s;animation:rotateBorder 5s linear infinite;pointer-events:none;}
        .card:hover::before{opacity:1;}
        .card:hover{border-color:rgba(0,200,150,0.12);box-shadow:0 8px 32px rgba(0,0,0,0.2);}
        @property --angle{syntax:'<angle>';initial-value:0deg;inherits:false;}
        @keyframes rotateBorder{to{--angle:360deg;}}

        .sec-title{font-family:'DM Mono',monospace;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#00C896;margin-bottom:28px;padding-bottom:14px;border-bottom:1px solid rgba(0,200,150,0.1);display:flex;align-items:center;gap:10px;}

        .input-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-bottom:28px;}
        @media(max-width:640px){.input-grid{grid-template-columns:1fr;}}
        .field{display:flex;flex-direction:column;gap:8px;}
        .field label{font-family:'DM Mono',monospace;font-size:10px;letter-spacing:0.15em;text-transform:uppercase;color:rgba(226,237,245,0.55);}
        .field input{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:10px;padding:13px 16px;color:#E2EDF5;font-family:'DM Mono',monospace;font-size:14px;outline:none;transition:all 0.3s;}
        .field input:focus{border-color:rgba(0,200,150,0.4);background:rgba(0,200,150,0.03);box-shadow:0 0 24px rgba(0,200,150,0.08);}
        .field input::placeholder{color:rgba(226,237,245,0.25);}

        /* ── Shimmer button ── */
        .analyze-btn{width:100%;padding:18px;background:linear-gradient(135deg,#00C896,#00B085);border:none;border-radius:12px;color:#040810;font-family:'Syne',sans-serif;font-size:14px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;cursor:pointer;transition:all 0.3s;position:relative;overflow:hidden;}
        .analyze-btn::before{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent);transition:left 0.6s;}
        .analyze-btn:hover:not(:disabled)::before{left:100%;}
        .analyze-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 8px 32px rgba(0,200,150,0.3);}
        .analyze-btn:disabled{opacity:0.5;cursor:not-allowed;}

        .metrics-row{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:32px;}
        @media(max-width:700px){.metrics-row{grid-template-columns:repeat(2,1fr);}}

        .metric-box{background:rgba(0,200,150,0.03);border:1px solid rgba(0,200,150,0.08);border-radius:12px;padding:18px;transition:all 0.3s;}
        .metric-box:hover{border-color:rgba(0,200,150,0.2);transform:translateY(-2px);box-shadow:0 6px 20px rgba(0,0,0,0.2);}
        .metric-box .mlabel{font-family:'DM Mono',monospace;font-size:9px;letter-spacing:0.15em;text-transform:uppercase;color:rgba(226,237,245,0.55);margin-bottom:10px;}
        .metric-box .mvalue{font-size:28px;font-weight:800;letter-spacing:-0.03em;color:#00C896;line-height:1;}
        .metric-box .msub{font-family:'DM Mono',monospace;font-size:10px;color:rgba(226,237,245,0.45);margin-top:8px;}

        .sigma-layout{display:flex;align-items:center;justify-content:center;gap:52px;margin-bottom:28px;flex-wrap:wrap;}
        .sigma-stats{display:flex;flex-direction:column;gap:18px;}
        .sigma-stat{display:flex;align-items:baseline;gap:14px;}
        .sigma-stat-label{font-family:'DM Mono',monospace;font-size:10px;letter-spacing:0.12em;text-transform:uppercase;color:rgba(226,237,245,0.55);width:100px;}
        .sigma-stat-val{font-size:20px;font-weight:700;letter-spacing:-0.02em;}

        .funnel-wrap{display:flex;flex-direction:column;gap:12px;}
        .funnel-row{display:flex;align-items:center;gap:14px;}
        .funnel-stage{font-family:'DM Mono',monospace;font-size:10px;letter-spacing:0.1em;text-transform:uppercase;color:rgba(226,237,245,0.55);width:110px;flex-shrink:0;}
        .funnel-track{flex:1;height:34px;background:rgba(255,255,255,0.03);border-radius:8px;overflow:hidden;}
        .funnel-fill{height:100%;border-radius:8px;display:flex;align-items:center;padding-left:12px;font-family:'DM Mono',monospace;font-size:11px;font-weight:500;transition:width 1.2s cubic-bezier(0.16,1,0.3,1);}
        .funnel-pct{fontFamily:"'DM Mono',monospace";fontSize:10;color:"rgba(226,237,245,0.5)";width:44;textAlign:"right";}

        .tab-row{display:flex;gap:2px;margin-bottom:28px;background:rgba(255,255,255,0.02);border-radius:10px;padding:3px;border:1px solid rgba(255,255,255,0.04);width:fit-content;}
        .tab{padding:9px 20px;font-family:'DM Mono',monospace;font-size:10px;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;color:rgba(226,237,245,0.5);border:none;border-radius:8px;transition:all 0.3s;background:transparent;}
        .tab.active{color:#00C896;background:rgba(0,200,150,0.12);box-shadow:0 2px 8px rgba(0,200,150,0.12);}

        .dmaic-grid{display:flex;flex-direction:column;gap:16px;}
        .dmaic-phase{border-left:3px solid;padding:20px 22px;border-radius:0 14px 14px 0;transition:all 0.3s;}
        .dmaic-phase:hover{transform:translateX(6px);box-shadow:4px 0 20px rgba(0,0,0,0.1);}
        .phase-header{display:flex;align-items:center;gap:10px;margin-bottom:10px;}
        .phase-label{font-family:'DM Mono',monospace;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;font-weight:500;}
        .phase-text{font-family:'DM Mono',monospace;font-size:12px;line-height:1.8;color:rgba(226,237,245,0.8);}

        .ai-output{font-family:'DM Mono',monospace;font-size:13px;line-height:1.9;color:rgba(226,237,245,0.8);white-space:pre-wrap;}

        .error-box{background:rgba(239,68,68,0.05);border:1px solid rgba(239,68,68,0.15);border-radius:12px;padding:18px;font-family:'DM Mono',monospace;font-size:12px;color:#FF6B6B;}

        .footer{margin-top:48px;padding-top:20px;border-top:1px solid rgba(255,255,255,0.04);display:flex;justify-content:space-between;}
        .footer span{font-family:'DM Mono',monospace;font-size:10px;color:rgba(226,237,245,0.35);letter-spacing:0.1em;}

        ::-webkit-scrollbar{width:6px;}::-webkit-scrollbar-track{background:transparent;}::-webkit-scrollbar-thumb{background:rgba(0,200,150,0.2);border-radius:3px;}
      `}</style>

      <div className="app">
        <div className="morph m1"/><div className="morph m2"/><div className="morph m3"/>
        <div className="grid-bg"/>
        <div className="container">
          <div className="header" style={{opacity:mounted?1:0,transform:mounted?"translateY(0)":"translateY(16px)",transition:"all 0.7s cubic-bezier(0.16,1,0.3,1)"}}>
            <div className="badge"><div className="dot"/>Six Sigma × RevOps × AI</div>
            <h1>Revenue Process<br/><span>Intelligence Engine</span></h1>
            <p className="subtitle">Input your GTM funnel data. Get a Six Sigma-calibrated DMAIC<br/>analysis with HubSpot-specific improvement playbooks — powered by Claude.</p>
          </div>

          <div className="card" style={{opacity:mounted?1:0,transform:mounted?"translateY(0)":"translateY(20px)",transition:"all 0.6s cubic-bezier(0.16,1,0.3,1) 0.1s"}}>
            <div className="sec-title"><span style={{fontSize:14}}>⚡</span> GTM FUNNEL INPUTS</div>
            <div className="input-grid">
              {fields.map((f,i)=>(
                <div key={f.k} className="field" style={{opacity:mounted?1:0,transform:mounted?"translateY(0)":"translateY(10px)",transition:`all 0.4s cubic-bezier(0.16,1,0.3,1) ${0.2+i*0.03}s`}}>
                  <label>{f.label}</label>
                  <input type={f.t} placeholder={f.ph} value={inputs[f.k]} onChange={set(f.k)}/>
                </div>
              ))}
            </div>
            <button className="analyze-btn" disabled={!canAnalyze||loading} onClick={analyze}>
              {loading?"⟳ Running Analysis...":"Run Six Sigma DMAIC Analysis →"}
            </button>
          </div>

          {loading && <div className="card"><LoadingSteps/></div>}
          {error && <div className="error-box">{error}</div>}

          {result && (
            <div ref={resultRef}>
              <div className="card" style={{animation:"slideUp 0.6s cubic-bezier(0.16,1,0.3,1)"}}>
                <div className="sec-title"><span style={{fontSize:14}}>📊</span> PROCESS SIGMA SCORE</div>
                <div className="sigma-layout">
                  <SigmaGauge sigma={result.metrics.sigma}/>
                  <div className="sigma-stats">
                    {[{l:"DPMO",v:Math.round(result.metrics.dpmo),c:sigmaColor(result.metrics.sigma),d:0,s:""},
                      {l:"Funnel Conv",v:result.metrics.overallConv,c:"#00C896",d:2,s:"%"},
                      {l:"LTV:CAC",v:result.metrics.ltvCac,c:result.metrics.ltvCac>=3?"#00C896":"#F59E0B",d:1,s:"x"},
                      {l:"Win Rate",v:result.metrics.oppToClose,c:"#A78BFA",d:1,s:"%"}
                    ].map(x=>(
                      <div key={x.l} className="sigma-stat">
                        <div className="sigma-stat-label">{x.l}</div>
                        <div className="sigma-stat-val" style={{color:x.c}}><AnimNum value={x.v} decimals={x.d} suffix={x.s}/></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="metrics-row">
                  {[{l:"Revenue",v:`$${result.metrics.revenue.toLocaleString()}`,c:"#00C896"},{l:"Lead→MQL",v:`${result.metrics.leadToMQL.toFixed(1)}%`,c:"#3B82F6"},
                    {l:"MQL→SQL",v:`${result.metrics.mqlToSQL.toFixed(1)}%`,c:"#8B5CF6"},{l:"SQL→Opp",v:`${result.metrics.sqlToOpp.toFixed(1)}%`,c:"#F59E0B"},
                    {l:"Opp→Close",v:`${result.metrics.oppToClose.toFixed(1)}%`,c:"#10B981"},{l:"Cycle",v:`${result.metrics.cycleLength}d`,c:"#EC4899"},
                  ].map((m,i)=>(
                    <div key={m.l} className="metric-box" style={{animation:`slideUp 0.5s cubic-bezier(0.16,1,0.3,1) ${i*0.06}s both`}}>
                      <div className="mlabel">{m.l}</div>
                      <div className="mvalue" style={{color:m.c,fontSize:m.l==="Revenue"?20:28}}>{m.v}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{animation:"slideUp 0.6s cubic-bezier(0.16,1,0.3,1) 0.15s both"}}>
                <div className="sec-title"><span style={{fontSize:14}}>🔻</span> REVENUE FUNNEL WATERFALL</div>
                <div className="funnel-wrap">
                  {result.metrics.funnel.map((s,i)=>{
                    const colors=["#3B82F6","#8B5CF6","#F59E0B","#10B981","#00C896"];
                    return (
                      <div key={s.label} className="funnel-row" style={{animation:`slideRight 0.5s cubic-bezier(0.16,1,0.3,1) ${i*0.1}s both`}}>
                        <div className="funnel-stage">{s.label}</div>
                        <div className="funnel-track">
                          <div className="funnel-fill" style={{width:`${Math.max(s.pct,2)}%`,background:`linear-gradient(90deg,${colors[i]}44,${colors[i]}11)`,borderLeft:`3px solid ${colors[i]}`,color:colors[i]}}>
                            {s.value>0?s.value.toLocaleString():"—"}
                          </div>
                        </div>
                        <div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:"rgba(226,237,245,0.5)",width:44,textAlign:"right"}}>{s.pct.toFixed(0)}%</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card" style={{animation:"slideUp 0.6s cubic-bezier(0.16,1,0.3,1) 0.3s both"}}>
                <div className="sec-title"><span style={{fontSize:14}}>🧠</span> AI-POWERED DMAIC IMPROVEMENT PLAYBOOK</div>
                <div className="tab-row">
                  {["overview","detail"].map(t=>(
                    <button key={t} className={`tab${tab===t?" active":""}`} onClick={()=>setTab(t)}>
                      {t==="overview"?"Phase Summary":"Full Report"}
                    </button>
                  ))}
                </div>
                {tab==="overview" && (
                  <div className="dmaic-grid">
                    {Object.entries(result.dmaic).map(([phase,text],i)=>(
                      <div key={phase} className="dmaic-phase" style={{borderLeftColor:phaseColors[phase]?.border,background:phaseColors[phase]?.bg,animation:`slideRight 0.4s cubic-bezier(0.16,1,0.3,1) ${i*0.08}s both`}}>
                        <div className="phase-header">
                          <span style={{fontSize:16}}>{phaseIcons[phase]}</span>
                          <div className="phase-label" style={{color:phaseColors[phase]?.label}}>{phase}</div>
                        </div>
                        <div className="phase-text">{text||"—"}</div>
                      </div>
                    ))}
                  </div>
                )}
                {tab==="detail" && <div className="ai-output"><TypeWriter text={result.raw} speed={8}/></div>}
              </div>
            </div>
          )}

          <div className="footer">
            <span>SIX SIGMA × REVOPS × AI ENGINE v2.0</span>
            <span>POWERED BY CLAUDE · HUBSPOT INTEGRATED</span>
          </div>
        </div>
      </div>
    </>
  );
}
