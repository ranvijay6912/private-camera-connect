const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const fs = require('fs');

const server = http.createServer((req,res)=>{
  if(req.url==='/' || req.url==='/index.html'){
    res.writeHead(200,{'content-type':'text/html; charset=utf-8'});
    fs.createReadStream(path.join(__dirname,'index.html')).pipe(res);
  } else { res.writeHead(404); res.end('Not found'); }
});
const wss = new WebSocket.Server({server, path:'/signal'});
const rooms = new Map();

function send(ws,obj){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj))}
wss.on('connection',ws=>{
  ws.on('message',raw=>{
    let m; try{m=JSON.parse(raw)}catch{return}
    if(m.type==='join'){
      if(typeof m.room!=='string' || !/^[a-zA-Z0-9_-]{4,32}$/.test(m.room) || !['camera','viewer'].includes(m.role)){
        send(ws,{type:'error',message:'Invalid room or role'});return;
      }
      ws.room=m.room; ws.role=m.role;
      if(!rooms.has(m.room))rooms.set(m.room,{camera:null,viewer:null});
      const r=rooms.get(m.room);
      if(r[m.role] && r[m.role].readyState===WebSocket.OPEN){
        send(ws,{type:'error',message:'That room already has a '+m.role+' phone connected.'});ws.close();return;
      }
      r[m.role]=ws; send(ws,{type:'joined'});
      const other=r[m.role==='camera'?'viewer':'camera'];
      if(other){send(ws,{type:'peer-ready'});send(other,{type:'peer-ready'});}
      return;
    }
    if(!ws.room)return;
    const r=rooms.get(ws.room); if(!r)return;
    const other=r[ws.role==='camera'?'viewer':'camera'];
    if(m.type==='leave'){
      if(other)send(other,{type:'peer-left'});
      return;
    }
    if(['offer','answer','ice'].includes(m.type) && other){
      // Only relay WebRTC negotiation messages; do not inspect or store media.
      send(other,m);
    }
  });
  ws.on('close',()=>{
    if(!ws.room)return;
    const r=rooms.get(ws.room); if(!r)return;
    if(r[ws.role]===ws)r[ws.role]=null;
    const other=r[ws.role==='camera'?'viewer':'camera'];
    if(other)send(other,{type:'peer-left'});
    if(!r.camera&&!r.viewer)rooms.delete(ws.room);
  });
});
const port=process.env.PORT||3000;
server.listen(port,()=>console.log('Private Camera Connect listening on '+port));
