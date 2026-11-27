const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
app.get("/", (_,res)=>res.send("Rocket Soccer multiplayer server is running."));
app.get("/health", (_,res)=>res.json({ok:true,players:io.engine.clientsCount}));
const casualQueue=[]; const rankedQueue=[]; const rooms=new Map(); const ratings=new Map();
const ratingOf=id=>ratings.get(id)||1000;
function elo(old,score,expected){return Math.round(old+32*(score-expected));}
const makeCode=()=>Math.random().toString(36).slice(2,7).toUpperCase();
function startPair(a,b,room,mode){
 const roomObj={players:[a,b],host:a,mode,code:room};rooms.set(room,roomObj);
 a.join(room);b.join(room);
 a.emit("matchFound",{room,team:"blue",host:true,mode,rating:ratingOf(a.id)});
 b.emit("matchFound",{room,team:"red",host:false,mode,rating:ratingOf(b.id)});
}
function pairQueue(queue,mode){
 while(queue.length>=2){const a=queue.shift(),b=queue.shift();if(!a.connected||!b.connected)continue;
 const room=makeCode();startPair(a,b,room,mode);}
}
io.on("connection",socket=>{
 socket.on("queue",mode=>{
  const q=mode==="ranked"?rankedQueue:casualQueue;
  if(casualQueue.includes(socket)||rankedQueue.includes(socket)){socket.emit("queueStatus","Already queued.");return;}
  q.push(socket);socket.data.queue=mode;
  socket.emit("queueStatus",mode==="ranked"?"Searching for ranked opponent...":"Searching for an online opponent...");pairQueue(q,mode);
 });
 socket.on("createRoom",()=>{
  const code=makeCode();const room={players:[socket],host:socket,mode:"party",code};rooms.set(code,room);socket.join(code);socket.data.room=code;socket.emit("roomCreated",{code});
 });
 socket.on("joinRoom",code=>{
  const room=rooms.get(String(code||"").toUpperCase());if(!room){socket.emit("roomError","Room not found. Check the code.");return;}
  if(room.players.length>=2){socket.emit("roomError","That room is full.");return;}
  room.players.push(socket);socket.join(room.code);socket.data.room=room.code;
  startPair(room.players[0],socket,room.code,"party");
 });
 socket.on("finishMatch",result=>{
  const room=socket.data.room;if(!room||!rooms.has(room))return;const r=rooms.get(room);
  if(r.host!==socket||r.mode!=="ranked"||r.players.length<2)return;
  const a=r.players[0],b=r.players[1];const oldA=ratingOf(a.id),oldB=ratingOf(b.id);
  const expectedA=1/(1+Math.pow(10,(oldB-oldA)/400));
  const outcome=result.blue===result.red?0.5:(result.blue>result.red?1:0);
  const newA=elo(oldA,outcome,expectedA),newB=elo(oldB,1-outcome,1-expectedA);
  ratings.set(a.id,newA);ratings.set(b.id,newB);
  a.emit("rankUpdate",{rating:newA,message:result.blue===result.red?"Draw":result.blue>result.red?"Blue won":"Blue lost"});
  b.emit("rankUpdate",{rating:newB,message:result.blue===result.red?"Draw":result.blue>result.red?"Red lost":"Red won"});
 });
 socket.on("playerState",state=>{
  const room=socket.data.room;if(!room||!rooms.has(room))return;
  const r=rooms.get(room);socket.to(room).emit("peerState",{player:state,ball:state.ball});
  if(state.match&&r.host===socket)io.to(room).emit("matchState",state.match);
 });
 socket.on("disconnect",()=>{
  for(const q of [casualQueue,rankedQueue]){const i=q.indexOf(socket);if(i>=0)q.splice(i,1);}
  const room=socket.data.room;if(room&&rooms.has(room)){socket.to(room).emit("roomError","Opponent disconnected.");rooms.delete(room);}
 });
});
const port=process.env.PORT||3000;server.listen(port,"0.0.0.0",()=>console.log("Rocket Soccer server on "+port));
