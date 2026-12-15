// Dependency-free export for GitHub Actions. This workbook contains no macros or external data connections.
import {deflateRawSync} from 'node:zlib';
const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const sheetNS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const relNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const fmt = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const serial = s=>Date.parse(s)/86400000+25569;
const letters = 'BCDEFGHIJK';
const columns = ['North America','South America','Europe','Africa','Asia','Oceania','Unknown'];
const sum = xs=>xs.reduce((a,b)=>a+b,0);
const cell = (id,x,s=0,f='')=>'<c r="'+id+'" s="'+s+'"'+(x==null?'/>':typeof x==='string'?' t="inlineStr"><is><t>'+esc(x)+'</t></is></c>': '>'+(f?'<f>'+esc(f)+'</f>':'')+'<v>'+x+'</v></c>');
const row = (i,body,h=14)=>'<row r="'+i+'" ht="'+h+'" customHeight="1">'+body+'</row>';
const line = (i,values,style)=>row(i,values.map((x,j)=>cell(letters[j]+i,x,style)).join(''));
function sheet({asOf,days}){
  const end=14+days.length;
  const totals=days.map(d=>sum(d.slice(1)));
  const records=days.map((d,j)=>{
    const i=j+15;
    return row(i,cell('B'+i,serial(d[0]),6)+d.slice(1).map((x,k)=>cell(letters[k+1]+i,x,7)).join('')+
      cell('J'+i,totals[j],8,'SUM(C'+i+':I'+i+')')+cell('K'+i,j===days.length-1?'In progress':j===0?'Launch day':'Closed',9));
  });
  const groups = [['Today',1],['Last 7 days',7],['Last 30 days',30],['Since launch',null]].map(([label,n],j)=>{
    const i=j+8;
    const vals=columns.map((_,k)=>{
      const c=letters[k+1], range=c+'$15:'+c+'$'+end;
      const formula=n?'SUMIFS('+range+',$B$15:$B$'+end+',">="&INT($C$5)-'+(n-1)+')':'SUM('+range+')';
      const rows=n?days.slice(-n):days;
      return cell(c+i,sum(rows.map(d=>d[k+1])),j===3?8:7,formula);
    });
    return row(i,cell('B'+i,label,j===3?11:0)+vals.join('')+cell('J'+i,sum(n?totals.slice(-n):totals),8,'SUM(C'+i+':I'+i+')'));
  });
  const data=[
    row(2,[...letters].map((c,i)=>cell(c+2,i?null:'THE PUG website visits by world region',1)).join(''),23),
    row(3,cell('B3','Worldwide visits',2)),
    row(5,cell('B5','As of (UTC)',2)+cell('C5',serial(asOf),5)+cell('E5','GitHub data',10)+cell('G5','Regions are estimates based on browser time zones.',3)),
    row(6,cell('B6','Only voluntary visits count. Repeat clicks within 30 minutes are excluded where browser storage is available.',3)),
    line(7,['Period',...columns,'Visits'],4),...groups,
    row(13,cell('A13','x',12)+cell('B13','Daily visits',2)+cell('C13','Visit counter',10)+cell('E13','The launch day and the latest day cover only part of the day.',3)),
    line(14,['Date (UTC)',...columns,'Visits','Day status'],4),...records
  ];
  const widths=[2.83203125,19,24,20,18,14,14,14,15,15,18];
  return xml+'<worksheet xmlns="'+sheetNS+'" xmlns:r="'+relNS+'">'+
    '<sheetPr><tabColor rgb="FF00285B"/><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:K'+end+'"/>'+
    '<sheetViews><sheetView showGridLines="0" workbookViewId="0" zoomScale="90"><pane xSplit="2" ySplit="14" topLeftCell="C15" activePane="bottomRight" state="frozen"/><selection pane="topRight" activeCell="C1" sqref="C1"/><selection pane="bottomLeft" activeCell="A15" sqref="A15"/><selection pane="bottomRight" activeCell="C15" sqref="C15"/></sheetView></sheetViews>'+
    '<sheetFormatPr defaultRowHeight="15"/><cols>'+widths.map((w,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols>'+
    '<sheetData>'+data.join('')+'</sheetData><autoFilter ref="B14:K'+end+'"/>'+
    '<hyperlinks><hyperlink ref="E5" r:id="rId1"/><hyperlink ref="C13" r:id="rId2"/></hyperlinks>'+
    '<pageMargins left="0.25" right="0.25" top="0.25" bottom="0.25" header="0.1" footer="0.1"/><pageSetup orientation="landscape" paperSize="1" fitToWidth="1" fitToHeight="0"/></worksheet>';
}
function styles(){
  const fonts=[['223F60',10,''],['00285B',14,'<b/>'],['00285B',10,'<b/>'],['354B64',10,'<i/>'],['03539E',10,'<u/>'],['B9CADB',10,'']];
  const xfs=[[0],[1,0,0,1],[2],[3],[2,2,0,0,'center'],[0,0,165,0,'right'],[0,0,164,0,'right'],[0,0,3,0,'right'],[2,3,3,0,'right'],[0,0,0,0,'center'],[4],[2,3],[5]];
  return xml+'<styleSheet xmlns="'+sheetNS+'"><numFmts count="2"><numFmt numFmtId="164" formatCode="mmm d, yyyy"/><numFmt numFmtId="165" formatCode="mmm d, yyyy hh:mm"/></numFmts>'+
    '<fonts count="'+fonts.length+'">'+fonts.map(([c,s,b])=>'<font><name val="Helvetica Neue"/><sz val="'+s+'"/><color rgb="FF'+c+'"/>'+b+'</font>').join('')+'</fonts>'+
    '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+['F2F2F2','E3EFFC'].map(c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/><bgColor indexed="64"/></patternFill></fill>').join('')+'</fills>'+
    '<borders count="2"><border/><border><bottom style="thin"><color rgb="FF99BFDE"/></bottom></border></borders>'+
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="'+xfs.length+'">'+
    xfs.map(([font,fill=0,num=0,border=0,align='left'])=>'<xf numFmtId="'+num+'" fontId="'+font+'" fillId="'+fill+'" borderId="'+border+'" xfId="0" applyNumberFormat="1" applyAlignment="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="'+align+'" vertical="center"/></xf>').join('')+
    '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
}
const rels=(pairs)=>xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+pairs.map(([type,path],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+relNS+'/'+type+'" Target="'+esc(path)+'"'+(type==='hyperlink'?' TargetMode="External"':'')+'/>').join('')+'</Relationships>';
export function parts(data){
  return {
   '[Content_Types].xml':xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+fmt+'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+fmt+'worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="'+fmt+'styles+xml"/></Types>',
   '_rels/.rels':rels([['officeDocument','xl/workbook.xml']]),
   'xl/workbook.xml':xml+'<workbook xmlns="'+sheetNS+'" xmlns:r="'+relNS+'"><bookViews><workbookView activeTab="0"/></bookViews><sheets><sheet name="Worldwide visits" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">&apos;Worldwide visits&apos;!$1:$14</definedName></definedNames><calcPr calcId="191029" calcMode="autoNoTable" fullCalcOnLoad="1" iterate="1" iterateCount="100" iterateDelta="0.001"/></workbook>',
   'xl/_rels/workbook.xml.rels':rels([['worksheet','worksheets/sheet1.xml'],['styles','styles.xml']]),
   'xl/worksheets/sheet1.xml':sheet(data),
   'xl/worksheets/_rels/sheet1.xml.rels':rels([['hyperlink','https://github.com/ChuyangY/PUGYANG/blob/main/analytics/daily.json'],['hyperlink','https://v2.jasoncameron.dev/abacus/']]),
   'xl/styles.xml':styles()
  };
}
function crc32(bytes){
  let n=0xffffffff;
  for(const b of bytes){
    n^=b;
    for(let i=0;i<8;i++) n=(n>>>1)^((n&1)?0xedb88320:0);
  }
  return (n^0xffffffff)>>>0;
}
// Excel's Open Packaging Conventions use ZIP with a central directory.
export function workbook(data){
  const entries=[], directory=[];
  let pos=0;
  for(const [name,src] of Object.entries(parts(data))){
    const fn=Buffer.from(name), bytes=Buffer.from(src), packed=deflateRawSync(bytes);
    const h=Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50,0); h.writeUInt16LE(20,4); h.writeUInt16LE(8,8);
    h.writeUInt16LE(33,12); h.writeUInt32LE(crc32(bytes),14);
    h.writeUInt32LE(packed.length,18);h.writeUInt32LE(bytes.length,22);h.writeUInt16LE(fn.length,26);
    const d=Buffer.alloc(46);d.writeUInt32LE(0x02014b50,0);d.writeUInt16LE(20,4);h.copy(d,6,4);d.writeUInt32LE(pos,42);
    directory.push(d,fn);entries.push(h,fn,packed);pos+=30+fn.length+packed.length;
  }
  const end=Buffer.alloc(22),index=Buffer.concat(directory);
  end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(directory.length/2,8);end.writeUInt16LE(directory.length/2,10);
  end.writeUInt32LE(index.length,12);end.writeUInt32LE(pos,16);
  return Buffer.concat([...entries,index,end]);
}
