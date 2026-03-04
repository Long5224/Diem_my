import { useState, useEffect, useCallback } from "react";

const MASTER = {
  "T3/2026": [
    {id:"m01",dept:"Studio",  pri:"KHAN_CAP",   text:"Audit toàn bộ chi phí job Studio T1-T2 — tìm nguyên nhân margin 2.24%"},
    {id:"m02",dept:"Studio",  pri:"KHAN_CAP",   text:"Review & điều chỉnh bảng giá dịch vụ Studio — áp dụng cost+ pricing"},
    {id:"m03",dept:"Studio",  pri:"KHAN_CAP",   text:"Xác định hợp đồng đang bán lỗ, lập kế hoạch xử lý từng HĐ"},
    {id:"m04",dept:"Hệ thống",pri:"KHAN_CAP",   text:"Ban hành SOP liên phòng 10 tiêu chí — họp all-hands phổ biến"},
    {id:"m05",dept:"Hệ thống",pri:"KHAN_CAP",   text:"Setup dashboard tài chính weekly — P&L riêng 6 phòng ban"},
    {id:"m06",dept:"Marketing",pri:"QUAN_TRONG",text:"Chuẩn hóa SOP campaign, so sánh hiệu quả Team Tommy vs Thành Đỗ"},
    {id:"m07",dept:"KOC",     pri:"QUAN_TRONG", text:"Lên kế hoạch xây phòng Booking KOC — JD, tuyển dụng, quy trình"},
    {id:"m08",dept:"TMĐT",    pri:"QUAN_TRONG", text:"Lên kế hoạch onboard 3 TikTok Shop đầu — chọn KH pilot"},
    {id:"m09",dept:"Nhân sự", pri:"QUAN_TRONG", text:"eNPS survey baseline toàn công ty 50 nhân viên"},
    {id:"m10",dept:"Sale",    pri:"BINH_THUONG",text:"Review quy trình handoff Brief Sale → Marketing/Studio"},
  ],
  "T4/2026": [
    {id:"m11",dept:"Studio",  pri:"KHAN_CAP",   text:"Studio margin phải đạt ≥15% — review tiến độ, điều chỉnh ngay"},
    {id:"m12",dept:"KOC",     pri:"QUAN_TRONG", text:"Xây KOC database 50 profiles — ký 2 HĐ KOC thử nghiệm"},
    {id:"m13",dept:"TMĐT",    pri:"QUAN_TRONG", text:"Onboard TikTok Shop #1 — vận hành thực tế, ghi nhận SOP"},
    {id:"m14",dept:"Marketing",pri:"QUAN_TRONG",text:"Scale Ads budget, review ROAS trung bình portfolio"},
    {id:"m15",dept:"Hệ thống",pri:"QUAN_TRONG", text:"OKR Q2 cascade xuống 6 phòng — họp chiến lược"},
  ],
  "T5/2026": [
    {id:"m16",dept:"Studio",  pri:"QUAN_TRONG", text:"Studio margin đạt ≥18% — tháng ổn định đầu tiên"},
    {id:"m17",dept:"KOC",     pri:"QUAN_TRONG", text:"KOC database 100+ profiles — ký HĐ Agency KOC đầu tiên"},
    {id:"m18",dept:"TMĐT",    pri:"QUAN_TRONG", text:"Onboard TikTok Shop #2 và #3 — đo lường GMV tháng đầu"},
    {id:"m19",dept:"Nhân sự", pri:"QUAN_TRONG", text:"Xác định 2 ứng viên Leader tiềm năng: Marketing + Studio"},
  ],
};

const DEPT = {
  "Studio":    {bg:"#fff0f0",fg:"#c62828",border:"#ffcdd2",accent:"#e53935"},
  "Marketing": {bg:"#fff3e0",fg:"#bf360c",border:"#ffccbc",accent:"#e64a19"},
  "Sale":      {bg:"#e8f5e9",fg:"#1b5e20",border:"#c8e6c9",accent:"#388e3c"},
  "KOC":       {bg:"#fce4ec",fg:"#880e4f",border:"#f8bbd0",accent:"#c2185b"},
  "TMĐT":      {bg:"#e8eaf6",fg:"#1a237e",border:"#c5cae9",accent:"#3949ab"},
  "Hệ thống":  {bg:"#e0f7fa",fg:"#006064",border:"#b2ebf2",accent:"#0097a7"},
  "Nhân sự":   {bg:"#f3e5f5",fg:"#4a148c",border:"#e1bee7",accent:"#7b1fa2"},
  "Khác":      {bg:"#f5f5f5",fg:"#37474f",border:"#e0e0e0",accent:"#607d8b"},
};

const PRI = {
  KHAN_CAP:    {label:"🔴 Khẩn cấp",  bg:"#ffebee",fg:"#c62828"},
  QUAN_TRONG:  {label:"🟡 Quan trọng",bg:"#fffde7",fg:"#f57f17"},
  BINH_THUONG: {label:"🟢 Bình thường",bg:"#e8f5e9",fg:"#2e7d32"},
};

const DEPT_TARGETS = {
  "Studio":    "Margin ≥20% (hiện 2.24%)",
  "Marketing": "Revenue ≥856M/tháng",
  "Sale":      "Win rate ≥30%",
  "KOC":       "200+ KOC profiles (T6)",
  "TMĐT":      "5+ TikTok Shops (T6)",
  "Hệ thống":  "SOP + Dashboard xong T3",
  "Nhân sự":   "eNPS ≥+20 | Turnover <10%",
};

const SK = "techpro_coo_v3";
const todayISO = () => new Date().toISOString().slice(0,10);
const addDays = (s,n) => { const d=new Date(s+"T00:00:00"); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); };
const fmtDate = s => new Date(s+"T00:00:00").toLocaleDateString("vi-VN",{weekday:"short",day:"2-digit",month:"2-digit"});
const fmtTime = () => new Date().toLocaleTimeString("vi-VN",{hour:"2-digit",minute:"2-digit"});

export default function App() {
  const [tab,setTab]           = useState("today");
  const [viewDate,setViewDate] = useState(todayISO);
  const [tasks,setTasks]       = useState({});
  const [logs,setLogs]         = useState({});
  const [masterDone,setMD]     = useState({});
  const [deptNotes,setDN]      = useState({});
  const [reminders,setRem]     = useState({});
  const [ready,setReady]       = useState(false);
  const [flash,setFlash]       = useState("");

  // form fields
  const [tText,setTText]   = useState(""); const [tDept,setTDept] = useState("Khác"); const [tPri,setTPri] = useState("QUAN_TRONG");
  const [lText,setLText]   = useState(""); const [lDept,setLDept] = useState("Khác");
  const [rText,setRText]   = useState(""); const [rDept,setRDept] = useState("Khác"); const [rPri,setRPri] = useState("QUAN_TRONG");
  const [exMonth,setExMonth] = useState("T3/2026");
  const [dTab,setDTab]     = useState("Studio");
  const [dNote,setDNote]   = useState(""); const [editingD,setEditingD] = useState(null);

  useEffect(()=>{
    (async()=>{
      try{
        const r = await window.storage.get(SK);
        if(r?.value){
          const d=JSON.parse(r.value);
          if(d.tasks)    setTasks(d.tasks);
          if(d.logs)     setLogs(d.logs);
          if(d.md)       setMD(d.md);
          if(d.dn)       setDN(d.dn);
          if(d.rem)      setRem(d.rem);
        }
      }catch{}
      setReady(true);
    })();
  },[]);

  const save = useCallback(async(t,l,md,dn,r)=>{
    try{
      await window.storage.set(SK,JSON.stringify({tasks:t,logs:l,md,dn,rem:r,at:new Date().toISOString()}));
      setFlash("saved"); setTimeout(()=>setFlash(""),2000);
    }catch{}
  },[]);

  const uT=(v)=>{setTasks(v);save(v,logs,masterDone,deptNotes,reminders);};
  const uL=(v)=>{setLogs(v); save(tasks,v,masterDone,deptNotes,reminders);};
  const uMD=(v)=>{setMD(v);  save(tasks,logs,v,deptNotes,reminders);};
  const uDN=(v)=>{setDN(v);  save(tasks,logs,masterDone,v,reminders);};
  const uR=(v)=>{setRem(v);  save(tasks,logs,masterDone,deptNotes,v);};

  const today = todayISO();
  const tomorrow = addDays(today,1);
  const dayTasks = tasks[viewDate]||[];
  const dayLogs  = logs[viewDate]||[];
  const todayRem = reminders[today]||[];
  const tomorrowRem = reminders[tomorrow]||[];
  const done = dayTasks.filter(t=>t.done).length;
  const pct  = dayTasks.length ? Math.round(done/dayTasks.length*100) : 0;
  const isToday = viewDate===today;
  const allDepts = Object.keys(DEPT);

  const addTask=()=>{
    if(!tText.trim()) return;
    const v={...tasks}; if(!v[viewDate]) v[viewDate]=[];
    v[viewDate]=[...v[viewDate],{id:Date.now()+"",text:tText.trim(),dept:tDept,pri:tPri,done:false,src:"manual"}];
    uT(v); setTText("");
  };
  const toggleTask=id=>{
    const v={...tasks};
    v[viewDate]=(v[viewDate]||[]).map(t=>t.id===id?{...t,done:!t.done}:t);
    uT(v);
  };
  const delTask=id=>{
    const v={...tasks}; v[viewDate]=(v[viewDate]||[]).filter(t=>t.id!==id); uT(v);
  };
  const carryFwd=()=>{
    const undone=dayTasks.filter(t=>!t.done); if(!undone.length) return;
    const next=addDays(viewDate,1);
    const v={...tasks}; if(!v[next]) v[next]=[];
    const ex=new Set(v[next].map(t=>t.id));
    const toAdd=undone.filter(t=>!ex.has(t.id));
    v[next]=[...v[next],...toAdd]; uT(v);
    setFlash(`moved_${toAdd.length}`); setTimeout(()=>setFlash(""),3000);
  };
  const addFromMaster=task=>{
    const v={...tasks}; if(!v[viewDate]) v[viewDate]=[];
    if(v[viewDate].some(t=>t.id===task.id)) return;
    v[viewDate]=[...v[viewDate],{...task,done:false,src:"master"}]; uT(v);
  };
  const addLog=()=>{
    if(!lText.trim()) return;
    const v={...logs}; if(!v[viewDate]) v[viewDate]=[];
    v[viewDate]=[...v[viewDate],{id:Date.now()+"",time:fmtTime(),text:lText.trim(),dept:lDept}];
    uL(v); setLText("");
  };
  const delLog=id=>{const v={...logs};v[viewDate]=(v[viewDate]||[]).filter(l=>l.id!==id);uL(v);};
  const addRem=()=>{
    if(!rText.trim()) return;
    const v={...reminders}; if(!v[tomorrow]) v[tomorrow]=[];
    v[tomorrow]=[...v[tomorrow],{id:Date.now()+"",text:rText.trim(),dept:rDept,pri:rPri}];
    uR(v); setRText("");
  };
  const delRem=(date,id)=>{const v={...reminders};v[date]=(v[date]||[]).filter(r=>r.id!==id);uR(v);};
  const promoteRem=(date,r)=>{
    const v={...tasks}; if(!v[today]) v[today]=[];
    if(!v[today].some(t=>t.id===r.id)) v[today]=[...v[today],{...r,done:false,src:"reminder"}];
    uT(v); delRem(date,r.id);
  };

  if(!ready) return(
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"100vh",background:"#0a1628",color:"#90caf9",fontSize:15,fontFamily:"system-ui"}}>
      Đang tải...
    </div>
  );

  const c = {
    card:{background:"#ffffff",borderRadius:18,padding:"16px",marginBottom:14,boxShadow:"0 2px 16px rgba(15,31,75,0.08)"},
    inp:{padding:"10px 14px",border:"1.5px solid #e8edf5",borderRadius:11,fontSize:14,outline:"none",fontFamily:"inherit",width:"100%",boxSizing:"border-box"},
    btn:(bg,fg="#fff",pad="10px 16px")=>({padding:pad,background:bg,color:fg,border:"none",borderRadius:11,cursor:"pointer",fontSize:13,fontWeight:700,fontFamily:"inherit",display:"inline-flex",alignItems:"center",justifyContent:"center",gap:4}),
    tag:d=>({fontSize:11,padding:"3px 9px",borderRadius:99,background:(DEPT[d]||DEPT["Khác"]).bg,color:(DEPT[d]||DEPT["Khác"]).fg,fontWeight:700,display:"inline-block",border:`1px solid ${(DEPT[d]||DEPT["Khác"]).border}`}),
    ptag:p=>({fontSize:11,padding:"3px 9px",borderRadius:99,background:(PRI[p]||PRI.BINH_THUONG).bg,color:(PRI[p]||PRI.BINH_THUONG).fg,fontWeight:700,display:"inline-block"}),
    row:{display:"flex",alignItems:"flex-start",gap:10,padding:"11px 0",borderBottom:"1px solid #f2f5fb"},
    sep:{margin:"14px 0",borderTop:"1.5px dashed #edf0f7"},
    label:{fontSize:11,fontWeight:800,color:"#9aa5b8",letterSpacing:1.2,textTransform:"uppercase",marginBottom:8},
  };

  return(
    <div style={{minHeight:"100vh",background:"#f0f4fb",fontFamily:"'DM Sans',system-ui,sans-serif",color:"#1a2234"}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet"/>

      {/* ── HEADER ── */}
      <div style={{background:"linear-gradient(160deg,#0a1628 0%,#0f2a5e 60%,#1a3a8c 100%)",position:"sticky",top:0,zIndex:100,boxShadow:"0 4px 24px rgba(0,0,0,0.3)"}}>
        <div style={{maxWidth:680,margin:"0 auto",padding:"14px 16px 0"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
            <div>
              <div style={{fontSize:9.5,letterSpacing:3,color:"#64b5f6",fontWeight:800,textTransform:"uppercase"}}>TECHPRO HOLDING</div>
              <div style={{fontSize:21,fontWeight:800,color:"#fff",lineHeight:1.15,letterSpacing:-0.5}}>COO War Room</div>
            </div>
            <div style={{textAlign:"right"}}>
              {flash==="saved"
                ? <div style={{background:"#43a047",color:"#fff",padding:"5px 13px",borderRadius:20,fontSize:11,fontWeight:800}}>✓ Đã lưu</div>
                : flash.startsWith("moved_")
                  ? <div style={{background:"#1565c0",color:"#fff",padding:"5px 13px",borderRadius:20,fontSize:11,fontWeight:800}}>→ Đã dời {flash.split("_")[1]} việc</div>
                  : <div>
                      <div style={{fontSize:11,color:"#90caf9",fontWeight:600}}>{new Date().toLocaleDateString("vi-VN",{weekday:"short",day:"2-digit",month:"2-digit",year:"numeric"})}</div>
                      {todayRem.length>0&&isToday&&<div style={{fontSize:11,color:"#ffd54f",fontWeight:700,marginTop:2}}>🔔 {todayRem.length} nhắc hôm nay</div>}
                    </div>
              }
            </div>
          </div>
          {/* TABS */}
          <div style={{display:"flex"}}>
            {[
              {k:"today",icon:"📅",label:"Hôm nay"},
              {k:"plan", icon:"🗺",label:"Kế hoạch"},
              {k:"log",  icon:"📓",label:"Nhật ký"},
              {k:"dept", icon:"📊",label:"Phòng ban"},
            ].map(({k,icon,label})=>(
              <button key={k} onClick={()=>setTab(k)} style={{
                flex:1,padding:"9px 4px 10px",border:"none",cursor:"pointer",fontFamily:"inherit",
                borderRadius:"10px 10px 0 0",fontSize:11.5,fontWeight:700,
                background:tab===k?"#f0f4fb":"transparent",
                color:tab===k?"#0a1628":"rgba(255,255,255,0.65)",
                transition:"all .15s",display:"flex",flexDirection:"column",alignItems:"center",gap:2.5,
              }}>
                <span style={{fontSize:16}}>{icon}</span>{label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── BODY ── */}
      <div style={{maxWidth:680,margin:"0 auto",padding:"16px 12px 100px"}}>

        {/* ════ TAB: HÔM NAY ════ */}
        {tab==="today"&&(<>

          {/* Date nav */}
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
            <button onClick={()=>setViewDate(addDays(viewDate,-1))} style={c.btn("#fff","#1a2234","9px 16px")}>‹</button>
            <div style={{flex:1,textAlign:"center"}}>
              <div style={{fontWeight:800,fontSize:17,color:"#0a1628"}}>{fmtDate(viewDate)}</div>
              <div style={{fontSize:11,fontWeight:700,marginTop:1,color:isToday?"#1565c0":viewDate>today?"#7b1fa2":"#9aa5b8"}}>
                {isToday?"● HÔM NAY":viewDate>today?"Ngày tới":"Đã qua"}
              </div>
            </div>
            <button onClick={()=>setViewDate(addDays(viewDate,1))} style={c.btn("#fff","#1a2234","9px 16px")}>›</button>
            {!isToday&&<button onClick={()=>setViewDate(today)} style={c.btn("#e8edf5","#0a1628","9px 13px")}>Hôm nay</button>}
          </div>

          {/* Reminder banner */}
          {isToday&&todayRem.length>0&&(
            <div style={{...c.card,background:"linear-gradient(135deg,#fff8e1,#fffde7)",border:"1.5px solid #ffe082",marginBottom:14}}>
              <div style={{fontWeight:800,fontSize:13,color:"#f57f17",marginBottom:10}}>🔔 Nhắc từ hôm qua</div>
              {todayRem.map(r=>(
                <div key={r.id} style={{...c.row,padding:"8px 0"}}>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:500,color:"#5d4037",lineHeight:1.4}}>{r.text}</div>
                    <div style={{marginTop:5,display:"flex",gap:5,flexWrap:"wrap"}}>
                      <span style={c.tag(r.dept)}>{r.dept}</span>
                      <span style={c.ptag(r.pri)}>{PRI[r.pri]?.label}</span>
                    </div>
                  </div>
                  <button onClick={()=>promoteRem(today,r)} style={c.btn("#f57f17","#fff","6px 11px")}>+ Thêm vào hôm nay</button>
                  <button onClick={()=>delRem(today,r.id)} style={{background:"none",border:"none",color:"#ccc",fontSize:20,cursor:"pointer",padding:"0 4px",lineHeight:1}}>×</button>
                </div>
              ))}
            </div>
          )}

          {/* Progress ring card */}
          {dayTasks.length>0&&(
            <div style={{...c.card,background:"linear-gradient(160deg,#0a1628,#1565c0)",padding:"16px 20px",marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:16}}>
                <div>
                  <div style={{fontSize:12,color:"#90caf9",fontWeight:700,marginBottom:2}}>TIẾN ĐỘ NGÀY</div>
                  <div style={{fontSize:32,fontWeight:800,color:"#fff",lineHeight:1}}>{pct}%</div>
                  <div style={{fontSize:12,color:"#90caf9",marginTop:2}}>{done}/{dayTasks.length} việc hoàn thành</div>
                </div>
                <div style={{flex:1}}>
                  <div style={{background:"rgba(255,255,255,0.15)",borderRadius:99,height:10,overflow:"hidden"}}>
                    <div style={{width:`${pct}%`,height:"100%",background:pct===100?"#a5d6a7":"#90caf9",borderRadius:99,transition:"width .5s ease"}}/>
                  </div>
                  <div style={{marginTop:10,display:"flex",gap:6,flexWrap:"wrap"}}>
                    {["KHAN_CAP","QUAN_TRONG","BINH_THUONG"].map(p=>{
                      const cnt=dayTasks.filter(t=>t.pri===p&&!t.done).length;
                      if(!cnt) return null;
                      return <span key={p} style={{fontSize:11,padding:"3px 9px",borderRadius:99,background:"rgba(255,255,255,0.15)",color:"#fff",fontWeight:600}}>{PRI[p].label.split(" ").slice(0,1)} {cnt}</span>;
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Task list */}
          <div style={c.card}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <div style={{fontWeight:800,fontSize:16,color:"#0a1628"}}>Việc cần làm</div>
              {dayTasks.some(t=>!t.done)&&(
                <button onClick={carryFwd} style={c.btn("#eef2ff","#1565c0","7px 12px")}>Dời sang mai →</button>
              )}
            </div>

            {dayTasks.length===0&&(
              <div style={{textAlign:"center",padding:"24px 0",color:"#c5cdd8",fontSize:13,fontStyle:"italic"}}>
                Chưa có việc — thêm bên dưới hoặc lấy từ tab Kế hoạch
              </div>
            )}

            {[...dayTasks].sort((a,b)=>{
              if(a.done!==b.done) return a.done?1:-1;
              const o={KHAN_CAP:0,QUAN_TRONG:1,BINH_THUONG:2};
              return (o[a.pri]||1)-(o[b.pri]||1);
            }).map(t=>(
              <div key={t.id} style={{...c.row,opacity:t.done?.4:1,transition:"opacity .2s"}}>
                <button onClick={()=>toggleTask(t.id)} style={{
                  width:24,height:24,borderRadius:7,flexShrink:0,marginTop:2,
                  border:`2px solid ${t.done?"#43a047":"#d0d8e4"}`,
                  background:t.done?"#43a047":"transparent",cursor:"pointer",
                  color:"#fff",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"
                }}>{t.done&&"✓"}</button>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:14,fontWeight:500,lineHeight:1.4,wordBreak:"break-word",textDecoration:t.done?"line-through":"none",color:"#1a2234"}}>{t.text}</div>
                  <div style={{display:"flex",gap:5,marginTop:6,flexWrap:"wrap"}}>
                    <span style={c.tag(t.dept)}>{t.dept}</span>
                    <span style={c.ptag(t.pri)}>{PRI[t.pri]?.label||t.pri}</span>
                    {t.src==="master"&&<span style={{fontSize:11,padding:"3px 9px",borderRadius:99,background:"#e8edf5",color:"#546e7a",fontWeight:700}}>📋 Plan</span>}
                    {t.src==="reminder"&&<span style={{fontSize:11,padding:"3px 9px",borderRadius:99,background:"#fff8e1",color:"#f57f17",fontWeight:700}}>🔔 Nhắc</span>}
                  </div>
                </div>
                <button onClick={()=>delTask(t.id)} style={{background:"none",border:"none",color:"#dde3ed",fontSize:22,cursor:"pointer",padding:"0 2px",lineHeight:1,flexShrink:0}}>×</button>
              </div>
            ))}

            <div style={c.sep}/>
            <div style={c.label}>Thêm việc mới</div>
            <textarea value={tText} onChange={e=>setTText(e.target.value)}
              onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();addTask();}}}
              rows={2} placeholder="Nhập việc cần làm… (Enter để thêm)"
              style={{...c.inp,resize:"none",marginBottom:8}}/>
            <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
              <select value={tDept} onChange={e=>setTDept(e.target.value)} style={{...c.inp,flex:"1 1 110px",width:"auto"}}>
                {allDepts.map(d=><option key={d}>{d}</option>)}
              </select>
              <select value={tPri} onChange={e=>setTPri(e.target.value)} style={{...c.inp,flex:"1 1 130px",width:"auto"}}>
                {Object.entries(PRI).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
              </select>
              <button onClick={addTask} style={c.btn("#0a1628","#fff","10px 20px")}>+ Thêm</button>
            </div>
          </div>

          {/* Daily log */}
          <div style={c.card}>
            <div style={{fontWeight:800,fontSize:16,color:"#0a1628",marginBottom:12}}>📓 Log hôm nay</div>
            {dayLogs.length===0&&<div style={{textAlign:"center",padding:"16px 0",color:"#c5cdd8",fontSize:13,fontStyle:"italic"}}>Chưa có ghi chép nào</div>}
            {dayLogs.map(l=>(
              <div key={l.id} style={c.row}>
                <div style={{fontFamily:"DM Mono",fontSize:11,color:"#9aa5b8",minWidth:40,paddingTop:2,flexShrink:0}}>{l.time}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,lineHeight:1.5,wordBreak:"break-word",color:"#1a2234"}}>{l.text}</div>
                  <span style={{...c.tag(l.dept),marginTop:5}}>{l.dept}</span>
                </div>
                <button onClick={()=>delLog(l.id)} style={{background:"none",border:"none",color:"#dde3ed",fontSize:22,cursor:"pointer",padding:"0 2px",lineHeight:1,flexShrink:0}}>×</button>
              </div>
            ))}
            <div style={c.sep}/>
            <div style={c.label}>Ghi lại hoạt động</div>
            <textarea value={lText} onChange={e=>setLText(e.target.value)}
              onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();addLog();}}}
              rows={2} placeholder="Đã làm gì? Quyết định gì? Vấn đề gì? (Enter để log)"
              style={{...c.inp,resize:"none",marginBottom:8}}/>
            <div style={{display:"flex",gap:7}}>
              <select value={lDept} onChange={e=>setLDept(e.target.value)} style={{...c.inp,flex:1,width:"auto"}}>
                {allDepts.map(d=><option key={d}>{d}</option>)}
              </select>
              <button onClick={addLog} style={c.btn("#37474f","#fff","10px 18px")}>+ Log</button>
            </div>
          </div>

          {/* Tomorrow reminders */}
          <div style={{...c.card,border:"1.5px solid #ffe082"}}>
            <div style={{fontWeight:800,fontSize:15,color:"#f57f17",marginBottom:3}}>🔔 Nhắc việc ngày mai</div>
            <div style={{fontSize:12,color:"#9aa5b8",marginBottom:12}}>Hiện banner nhắc khi mở app vào {fmtDate(tomorrow)}</div>
            {tomorrowRem.map(r=>(
              <div key={r.id} style={c.row}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,lineHeight:1.4,wordBreak:"break-word"}}>{r.text}</div>
                  <div style={{marginTop:5,display:"flex",gap:5,flexWrap:"wrap"}}>
                    <span style={c.tag(r.dept)}>{r.dept}</span>
                    <span style={c.ptag(r.pri)}>{PRI[r.pri]?.label}</span>
                  </div>
                </div>
                <button onClick={()=>delRem(tomorrow,r.id)} style={{background:"none",border:"none",color:"#dde3ed",fontSize:22,cursor:"pointer",padding:"0 2px",lineHeight:1}}>×</button>
              </div>
            ))}
            <div style={c.sep}/>
            <input value={rText} onChange={e=>setRText(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&addRem()}
              placeholder="Việc quan trọng ngày mai…"
              style={{...c.inp,marginBottom:8}}/>
            <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
              <select value={rDept} onChange={e=>setRDept(e.target.value)} style={{...c.inp,flex:"1 1 100px",width:"auto"}}>
                {allDepts.map(d=><option key={d}>{d}</option>)}
              </select>
              <select value={rPri} onChange={e=>setRPri(e.target.value)} style={{...c.inp,flex:"1 1 130px",width:"auto"}}>
                {Object.entries(PRI).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
              </select>
              <button onClick={addRem} style={c.btn("#f57f17","#fff","10px 16px")}>+ Nhắc</button>
            </div>
          </div>
        </>)}

        {/* ════ TAB: KẾ HOẠCH ════ */}
        {tab==="plan"&&(<>
          <div style={c.card}>
            <div style={{fontWeight:800,fontSize:16,color:"#0a1628",marginBottom:4}}>Master Action Plan 2026</div>
            <div style={{fontSize:13,color:"#6b7a90"}}>Từ tài liệu chiến lược đã xây dựng. Nhấn <b>+ Hôm nay</b> để đưa vào ngày đang xem <b>({fmtDate(viewDate)})</b>.</div>
          </div>

          {Object.entries(MASTER).map(([month,mts])=>{
            const mDone=mts.filter(t=>masterDone[t.id]).length;
            const open=exMonth===month;
            return(
              <div key={month} style={{...c.card,padding:0,overflow:"hidden"}}>
                <button onClick={()=>setExMonth(open?null:month)} style={{
                  width:"100%",padding:"14px 18px",background:open?"#f5f8ff":"#fff",
                  border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",fontFamily:"inherit"
                }}>
                  <div style={{display:"flex",alignItems:"center",gap:12}}>
                    <span style={{fontWeight:800,fontSize:16,color:"#0a1628"}}>{month}</span>
                    <span style={{fontSize:12,fontWeight:700,color:mDone===mts.length?"#43a047":"#9aa5b8"}}>{mDone}/{mts.length} xong</span>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{background:"#e8edf5",borderRadius:99,height:6,width:64,overflow:"hidden"}}>
                      <div style={{width:`${mts.length?Math.round(mDone/mts.length*100):0}%`,height:"100%",background:"#1565c0",borderRadius:99}}/>
                    </div>
                    <span style={{color:"#bcc5d3",fontSize:13}}>{open?"▲":"▼"}</span>
                  </div>
                </button>

                {open&&mts.map(t=>{
                  const inDay=(tasks[viewDate]||[]).some(x=>x.id===t.id);
                  const isDone=masterDone[t.id];
                  return(
                    <div key={t.id} style={{display:"flex",gap:10,padding:"11px 18px",borderTop:"1px solid #f2f5fb",background:isDone?"#fafbfc":"#fff",opacity:isDone?.5:1}}>
                      <button onClick={()=>uMD({...masterDone,[t.id]:!isDone})} style={{
                        width:22,height:22,borderRadius:7,flexShrink:0,marginTop:2,
                        border:`2px solid ${isDone?"#43a047":"#d0d8e4"}`,background:isDone?"#43a047":"transparent",
                        cursor:"pointer",color:"#fff",fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"
                      }}>{isDone&&"✓"}</button>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:13,fontWeight:500,lineHeight:1.4,wordBreak:"break-word",textDecoration:isDone?"line-through":"none"}}>{t.text}</div>
                        <div style={{display:"flex",gap:5,marginTop:6,flexWrap:"wrap"}}>
                          <span style={c.tag(t.dept)}>{t.dept}</span>
                          <span style={c.ptag(t.pri)}>{PRI[t.pri]?.label}</span>
                        </div>
                      </div>
                      <button onClick={()=>addFromMaster(t)} disabled={inDay||isDone} style={{
                        ...c.btn(inDay||isDone?"#eef2ff":"#1565c0",inDay||isDone?"#9aa5b8":"#fff","6px 11px"),
                        flexShrink:0,fontSize:11,
                      }}>{inDay?"✓ Có rồi":"+ Hôm nay"}</button>
                    </div>
                  );
                })}
              </div>
            );
          })}

          {/* 7-day mini calendar */}
          <div style={c.card}>
            <div style={{fontWeight:800,fontSize:15,color:"#0a1628",marginBottom:12}}>📅 7 ngày tới</div>
            {Array.from({length:7}).map((_,i)=>{
              const d=addDays(today,i);
              const dt=tasks[d]||[];
              const dn=dt.filter(t=>t.done).length;
              const isV=d===viewDate;
              const hasMail=(reminders[d]||[]).length>0;
              return(
                <button key={d} onClick={()=>{setViewDate(d);setTab("today");}} style={{
                  display:"flex",alignItems:"center",gap:10,padding:"9px 12px",width:"100%",
                  borderRadius:12,marginBottom:4,cursor:"pointer",border:"none",textAlign:"left",fontFamily:"inherit",
                  background:isV?"#e8edf5":d===today?"#eef5ff":"transparent",
                  outline:d===today?"2px solid #1565c0":"none",
                  boxSizing:"border-box",
                }}>
                  <div style={{minWidth:80,fontSize:12.5,fontWeight:d===today?800:600,color:d===today?"#1565c0":"#546e7a"}}>
                    {i===0?"Hôm nay":fmtDate(d)}
                  </div>
                  {dt.length>0
                    ?<>
                      <div style={{flex:1,background:"#e8edf5",borderRadius:99,height:5,overflow:"hidden"}}>
                        <div style={{width:`${Math.round(dn/dt.length*100)}%`,height:"100%",background:"#1565c0",borderRadius:99}}/>
                      </div>
                      <div style={{fontSize:11,color:"#9aa5b8",fontWeight:600,minWidth:52,textAlign:"right"}}>{dn}/{dt.length}</div>
                    </>
                    :<div style={{flex:1,fontSize:12,color:"#c5cdd8",fontStyle:"italic"}}>Chưa có việc</div>
                  }
                  {hasMail&&<span style={{fontSize:13}}>🔔</span>}
                </button>
              );
            })}
          </div>
        </>)}

        {/* ════ TAB: NHẬT KÝ ════ */}
        {tab==="log"&&(<>
          <div style={c.card}>
            <div style={{fontWeight:800,fontSize:16,color:"#0a1628",marginBottom:4}}>Nhật ký hoạt động</div>
            <div style={{fontSize:13,color:"#6b7a90"}}>Toàn bộ log theo ngày — nhìn lại đã làm gì, quyết định gì, vấn đề gì.</div>
          </div>

          {Object.entries(logs).sort((a,b)=>b[0].localeCompare(a[0])).filter(([,v])=>v.length>0).length===0&&(
            <div style={{...c.card,textAlign:"center",padding:"44px",color:"#c5cdd8",fontSize:14,fontStyle:"italic"}}>
              Chưa có nhật ký — bắt đầu log từ tab Hôm nay
            </div>
          )}

          {Object.entries(logs).sort((a,b)=>b[0].localeCompare(a[0])).filter(([,v])=>v.length>0).map(([date,dl])=>{
            const dt=tasks[date]||[];
            const dn=dt.filter(t=>t.done).length;
            const undone=dt.filter(t=>!t.done);
            return(
              <div key={date} style={{...c.card,padding:0,overflow:"hidden"}}>
                <div style={{padding:"12px 16px",background:"#0a1628",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:6}}>
                  <div style={{fontWeight:800,fontSize:14,color:"#fff"}}>{fmtDate(date)}</div>
                  <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                    {dt.length>0&&<span style={{fontSize:11,background:"rgba(165,214,167,0.25)",color:"#a5d6a7",padding:"3px 10px",borderRadius:99,fontWeight:700}}>✓ {dn}/{dt.length} việc</span>}
                    <span style={{fontSize:11,background:"rgba(144,202,249,0.2)",color:"#90caf9",padding:"3px 10px",borderRadius:99}}>📓 {dl.length} log</span>
                  </div>
                </div>
                {dl.map(l=>(
                  <div key={l.id} style={{display:"flex",gap:8,padding:"9px 16px",borderBottom:"1px solid #f5f7fb",alignItems:"flex-start"}}>
                    <div style={{fontFamily:"DM Mono",fontSize:10.5,color:"#9aa5b8",minWidth:40,paddingTop:2,flexShrink:0}}>{l.time}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:13,lineHeight:1.5,wordBreak:"break-word",color:"#1a2234"}}>{l.text}</div>
                      <span style={{...c.tag(l.dept),marginTop:5}}>{l.dept}</span>
                    </div>
                  </div>
                ))}
                {dn>0&&(
                  <div style={{padding:"10px 16px",background:"#f8fbf8"}}>
                    <div style={{fontSize:10,color:"#9aa5b8",fontWeight:800,letterSpacing:1.2,textTransform:"uppercase",marginBottom:6}}>Hoàn thành</div>
                    {dt.filter(t=>t.done).map(t=>(
                      <div key={t.id} style={{fontSize:12,color:"#546e7a",marginBottom:4,display:"flex",gap:5,alignItems:"flex-start",flexWrap:"wrap"}}>
                        <span style={{color:"#43a047",fontWeight:700,flexShrink:0}}>✓</span>
                        <span style={{textDecoration:"line-through",wordBreak:"break-word"}}>{t.text}</span>
                        <span style={c.tag(t.dept)}>{t.dept}</span>
                      </div>
                    ))}
                  </div>
                )}
                {undone.length>0&&(
                  <div style={{padding:"10px 16px",background:"#fff8f8"}}>
                    <div style={{fontSize:10,color:"#ef9a9a",fontWeight:800,letterSpacing:1.2,textTransform:"uppercase",marginBottom:6}}>Chưa xong</div>
                    {undone.map(t=>(
                      <div key={t.id} style={{fontSize:12,color:"#c62828",marginBottom:4,display:"flex",gap:5,alignItems:"flex-start",flexWrap:"wrap"}}>
                        <span style={{flexShrink:0}}>○</span>
                        <span style={{wordBreak:"break-word"}}>{t.text}</span>
                        <span style={c.tag(t.dept)}>{t.dept}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </>)}

        {/* ════ TAB: PHÒNG BAN ════ */}
        {tab==="dept"&&(<>
          <div style={c.card}>
            <div style={{fontWeight:800,fontSize:16,color:"#0a1628",marginBottom:4}}>Theo dõi từng phòng ban</div>
            <div style={{fontSize:13,color:"#6b7a90"}}>Tiến độ Master Plan, ghi chú trạng thái, log hoạt động theo phòng.</div>
          </div>

          {/* Dept pill selector */}
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14}}>
            {Object.keys(DEPT_TARGETS).map(d=>{
              const cfg=DEPT[d]||DEPT["Khác"];
              const active=dTab===d;
              return(
                <button key={d} onClick={()=>setDTab(d)} style={{
                  padding:"7px 14px",borderRadius:20,cursor:"pointer",fontSize:12,fontWeight:700,fontFamily:"inherit",
                  border:`2px solid ${active?cfg.accent:cfg.border}`,
                  background:active?cfg.accent:"#fff",color:active?"#fff":cfg.fg,
                  transition:"all .15s",
                }}>{d}</button>
              );
            })}
          </div>

          {(()=>{
            const d=dTab;
            const cfg=DEPT[d]||DEPT["Khác"];
            const tgt=DEPT_TARGETS[d];
            const masterForD=Object.values(MASTER).flat().filter(t=>t.dept===d);
            const mDoneCnt=masterForD.filter(t=>masterDone[t.id]).length;
            const allDT=Object.entries(tasks).flatMap(([dt,ts])=>ts.filter(t=>t.dept===d).map(t=>({...t,date:dt})));
            const allDL=Object.entries(logs).flatMap(([dt,ls])=>ls.filter(l=>l.dept===d).map(l=>({...l,date:dt})));
            const note=deptNotes[d];

            return(<>
              {/* Stats header */}
              <div style={{...c.card,background:`linear-gradient(135deg,${cfg.bg},#fff)`,border:`1.5px solid ${cfg.border}`}}>
                <div style={{fontWeight:800,fontSize:20,color:cfg.fg,marginBottom:4}}>{d}</div>
                <div style={{fontSize:12,color:cfg.fg,opacity:.75,marginBottom:14}}>🎯 {tgt}</div>
                <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                  {[
                    {label:"Việc đã xong",  val:allDT.filter(t=>t.done).length},
                    {label:"Plan xong",     val:`${mDoneCnt}/${masterForD.length}`},
                    {label:"Log entries",   val:allDL.length},
                    {label:"Còn tồn đọng", val:allDT.filter(t=>!t.done).length},
                  ].map(({label,val})=>(
                    <div key={label} style={{flex:"1 1 80px",background:"rgba(255,255,255,0.8)",borderRadius:12,padding:"10px 12px",textAlign:"center",border:`1px solid ${cfg.border}`}}>
                      <div style={{fontSize:22,fontWeight:800,color:cfg.accent}}>{val}</div>
                      <div style={{fontSize:11,color:"#9aa5b8",marginTop:1}}>{label}</div>
                    </div>
                  ))}
                </div>
                {masterForD.length>0&&(
                  <div style={{marginTop:12}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                      <span style={{fontSize:11,color:cfg.fg,fontWeight:700}}>Tiến độ Master Plan</span>
                      <span style={{fontSize:11,color:cfg.fg,fontWeight:700}}>{Math.round(mDoneCnt/masterForD.length*100)}%</span>
                    </div>
                    <div style={{background:`${cfg.border}`,borderRadius:99,height:7,overflow:"hidden"}}>
                      <div style={{width:`${Math.round(mDoneCnt/masterForD.length*100)}%`,height:"100%",background:cfg.accent,borderRadius:99,transition:"width .5s"}}/>
                    </div>
                  </div>
                )}
              </div>

              {/* Master plan tasks */}
              {masterForD.length>0&&(
                <div style={c.card}>
                  <div style={{fontWeight:800,fontSize:15,color:"#0a1628",marginBottom:12}}>📋 Master Plan — {d}</div>
                  {masterForD.map(t=>{
                    const done=masterDone[t.id];
                    return(
                      <div key={t.id} style={{display:"flex",gap:10,padding:"10px 0",borderBottom:"1px solid #f2f5fb",opacity:done?.4:1}}>
                        <button onClick={()=>uMD({...masterDone,[t.id]:!done})} style={{
                          width:22,height:22,borderRadius:7,flexShrink:0,marginTop:2,
                          border:`2px solid ${done?"#43a047":"#d0d8e4"}`,background:done?"#43a047":"transparent",
                          cursor:"pointer",color:"#fff",fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"
                        }}>{done&&"✓"}</button>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontSize:13,fontWeight:500,lineHeight:1.4,wordBreak:"break-word",textDecoration:done?"line-through":"none"}}>{t.text}</div>
                          <div style={{marginTop:5,display:"flex",gap:5,flexWrap:"wrap"}}>
                            <span style={c.ptag(t.pri)}>{PRI[t.pri]?.label}</span>
                          </div>
                        </div>
                        <button onClick={()=>{
                          const v={...tasks};if(!v[viewDate])v[viewDate]=[];
                          if(!v[viewDate].some(x=>x.id===t.id))v[viewDate]=[...v[viewDate],{...t,done:false,src:"master"}];
                          uT(v);
                        }} style={{...c.btn(cfg.accent,"#fff","6px 10px"),flexShrink:0,fontSize:11}}>+ Hôm nay</button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Notes */}
              <div style={c.card}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                  <div style={{fontWeight:800,fontSize:15,color:"#0a1628"}}>📝 Ghi chú / Trạng thái</div>
                  {note?.at&&<div style={{fontSize:11,color:"#9aa5b8"}}>Cập nhật {new Date(note.at).toLocaleDateString("vi-VN")}</div>}
                </div>
                {editingD===d
                  ?<>
                    <textarea value={dNote} onChange={e=>setDNote(e.target.value)} rows={5}
                      style={{...c.inp,resize:"vertical",marginBottom:10}}
                      placeholder="Trạng thái hiện tại, vấn đề đang xử lý, quyết định gần nhất..."/>
                    <div style={{display:"flex",gap:8}}>
                      <button onClick={()=>{uDN({...deptNotes,[d]:{note:dNote,at:new Date().toISOString()}});setEditingD(null);}} style={c.btn("#43a047")}>💾 Lưu</button>
                      <button onClick={()=>setEditingD(null)} style={c.btn("#f5f5f5","#666")}>Huỷ</button>
                    </div>
                  </>
                  :<div onClick={()=>{setDNote(note?.note||"");setEditingD(d);}} style={{
                    minHeight:88,padding:"12px 14px",background:"#f8faff",borderRadius:12,cursor:"pointer",
                    fontSize:13,lineHeight:1.6,color:note?.note?"#1a2234":"#c5cdd8",
                    fontStyle:note?.note?"normal":"italic",border:"1.5px dashed #e8edf5",wordBreak:"break-word"
                  }}>
                    {note?.note||"Chưa có ghi chú — nhấn để thêm trạng thái phòng ban..."}
                  </div>
                }
              </div>

              {/* Recent logs */}
              {allDL.length>0&&(
                <div style={c.card}>
                  <div style={{fontWeight:800,fontSize:15,color:"#0a1628",marginBottom:12}}>📓 Log gần nhất — {d}</div>
                  {allDL.slice(-8).reverse().map((l,i)=>(
                    <div key={i} style={{display:"flex",gap:8,padding:"8px 0",borderBottom:"1px solid #f2f5fb",alignItems:"flex-start"}}>
                      <div style={{fontFamily:"DM Mono",fontSize:10,color:"#9aa5b8",minWidth:68,paddingTop:2,flexShrink:0}}>{fmtDate(l.date)} {l.time}</div>
                      <div style={{fontSize:13,lineHeight:1.4,wordBreak:"break-word",color:"#1a2234"}}>{l.text}</div>
                    </div>
                  ))}
                </div>
              )}
            </>);
          })()}
        </>)}

      </div>
    </div>
  );
}
