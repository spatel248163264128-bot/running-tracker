function login(){

let name=document.getElementById("name").value
let email=document.getElementById("email").value
let password=document.getElementById("password").value

if(name=="" || email=="" || password==""){
alert("Please fill all fields")
return
}

localStorage.setItem("username",name)

window.location="dashboard.html"

}

if(window.location.pathname.includes("dashboard")){

document.getElementById("username").innerHTML=
"Welcome "+localStorage.getItem("username")

var map=L.map('map').setView([0,0],13)

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png')
.addTo(map)

let startTime
let distance=0
let lastPosition
let route=[]

window.startRun=function(){

startTime=Date.now()

navigator.geolocation.watchPosition(function(position){

let lat=position.coords.latitude
let lon=position.coords.longitude

map.setView([lat,lon],15)

route.push([lat,lon])

L.polyline(route,{color:"red"}).addTo(map)

if(lastPosition){

let d=getDistance(
lastPosition.lat,
lastPosition.lon,
lat,
lon
)

distance+=d

document.getElementById("distance").innerHTML=
(distance/1000).toFixed(2)

}

lastPosition={lat:lat,lon:lon}

})

}

window.stopRun=function(){

let time=(Date.now()-startTime)/3600000

let speed=(distance/1000)/time

document.getElementById("speed").innerHTML=
speed.toFixed(2)

let calories=(distance/1000)*70*1.036

document.getElementById("calories").innerHTML=
calories.toFixed(2)

let points=Math.floor(distance/100)

let totalPoints=(parseInt(localStorage.getItem("points"))||0)+points

localStorage.setItem("points",totalPoints)

document.getElementById("points").innerHTML=totalPoints

saveRun(distance,speed)

}

function getDistance(lat1,lon1,lat2,lon2){

let R=6371e3
let p1=lat1*Math.PI/180
let p2=lat2*Math.PI/180
let dp=(lat2-lat1)*Math.PI/180
let dl=(lon2-lon1)*Math.PI/180

let a=Math.sin(dp/2)*Math.sin(dp/2)+
Math.cos(p1)*Math.cos(p2)*
Math.sin(dl/2)*Math.sin(dl/2)

let c=2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))

return R*c

}

function saveRun(d,s){

let runs=JSON.parse(localStorage.getItem("runs"))||[]

runs.push({

date:new Date(),
distance:d,
speed:s

})

runs=runs.filter(r=>{

let diff=(new Date()-new Date(r.date))/86400000
return diff<=7

})

localStorage.setItem("runs",JSON.stringify(runs))

loadHistory()
showChart()

}

function loadHistory(){

let runs=JSON.parse(localStorage.getItem("runs"))||[]

let html=""

runs.forEach(r=>{

html+=`
<tr>
<td>${new Date(r.date).toLocaleDateString()}</td>
<td>${(r.distance/1000).toFixed(2)}</td>
<td>${r.speed.toFixed(2)}</td>
</tr>
`

})

document.getElementById("history").innerHTML=html

}

function showChart(){

let runs=JSON.parse(localStorage.getItem("runs"))||[]

let labels=runs.map(r=>new Date(r.date).toLocaleDateString())

let data=runs.map(r=>(r.distance/1000).toFixed(2))

new Chart(document.getElementById("runChart"),{

type:"line",

data:{

labels:labels,

datasets:[{

label:"Distance (km)",
data:data

}]

}

})

}

loadHistory()
showChart()

document.getElementById("points").innerHTML=
localStorage.getItem("points")||0

}