import express from "express";
import axios from "axios";

const app = express();
const port= 3000;
const API_URL1="https://geocoding-api.open-meteo.com/v1/search?name=";
const API_URL2="https://api.open-meteo.com/v1/forecast?";

const API_KEY= "54b1d4cec3e6ca773600a65133c5840c";

app.use(express.static("public"));
app.use(express.urlencoded({extended:true}));

app.get("/", async(req,res)=>{

    res.render("index.ejs",{
        placename:"",
        temperaTure:"°c",
        imageurl:"/image/default.png",
        minTemp:"°c Min",
        maxTemp:"°c Max",
        tempnow:"°c Now",
        realtimeprecipetation:"-",
        isdaycheck:"-", 
        countryname:"-",
        statename:"-",
    });


});
app.post("/submit", async (req,res)=>{
    try{
    const place = req.body.placename;
    const result = await axios.get(API_URL1+place);
    const lati = result.data.results[0].latitude;
    const longi= result.data.results[0].longitude;
    const result2 = await axios.get(API_URL2+"latitude="+lati+"&longitude="+longi+"&hourly=temperature_2m,is_day,weather_code,precipitation&timezone=auto");
    // console.log(result2.data);
    
    // console.log("Latitude:"+lati);
    // console.log ("Longitude:"+longi);
    const time= result2.data.hourly.time;
    const temp= result2.data.hourly.temperature_2m;
    const prepi= result2.data.hourly.precipitation;
    const weather_code =result2.data.hourly.weather_code;
    const is_day = result2.data.hourly.is_day;
    const zonetime= result2.data.timezone;
    const countryname= result.data.results[0].country;
    const state = result.data.results[0].admin1;

//date formating section:
    const  date = new Date();
    const tzDate= new Date(date.toLocaleString("en-US",{timeZone:zonetime}));
    const year= tzDate.getFullYear();
    const month = String(tzDate.getMonth()+1).padStart(2,'0');
    const day = String(tzDate.getDate()).padStart(2,'0');
    const hours = String(tzDate.getHours()).padStart(2, '0');
    const formatted =`${year}-${month}-${day}T${hours}:00`;
    const normaldate=`${year}-${month}-${day}`;
    console.log(formatted);




    const targetdate= normaldate;
    const tempforday=[];
    const prepiforday= [];
    const weathercode=[];
    const isday=[];

    let realtimetemp , realtimeprecipetation ,  realtimeweathercode ,realtimeisday ;

    time.forEach((t,i)=>{
        if(t.startsWith(targetdate)){
            tempforday.push(temp[i]);
            prepiforday.push(prepi[i]);
            weathercode.push(weather_code[i]);
            isday.push(is_day[i]);

        }
        if(t.startsWith(formatted)){
              realtimetemp = temp[i];
              realtimeprecipetation= prepi[i];
              realtimeweathercode = weather_code[i];
              realtimeisday = is_day[i];

        }
    });
    console.log("temperature of ",targetdate,"is:",tempforday);
    console.log("precipitation for ",targetdate,"is:",prepiforday);
    console.log("weather code for ",targetdate,"is:",weathercode);
    console.log("day of night for ",targetdate,"is:",isday);

    console.log(realtimetemp);
    console.log(realtimeprecipetation);
    console.log(realtimeweathercode);
    console.log(realtimeisday);

    let isdaycheck , imageurlselector;
    if(realtimeisday==1){
        isdaycheck="Day Time" ;

    }else{
        isdaycheck="Night Time";
    }


    if(realtimeweathercode == 0){
        imageurlselector="/image/sun.png";
    }
    else if( realtimeweathercode==1|| realtimeweathercode==2 ||realtimeweathercode==3){
        imageurlselector="/image/pcloudy.png";

    }
    else if(realtimeweathercode == 45 ||realtimeweathercode== 48 ){
        imageurlselector="/image/fog.png";
    }
    else if(realtimeweathercode == 51|| realtimeweathercode==53 || realtimeweathercode== 55){
        imageurlselector="/image/drizzle.png";
    }
    else if( realtimeweathercode == 56 || realtimeweathercode==57){
        imageurlselector="/image/freezing-drizzle.png";
    }
    else if(realtimeweathercode== 61 || realtimeweathercode==  63 || realtimeweathercode==65){
        imageurlselector="/image/heavy-rain.png";
    }
    else if( realtimeweathercode == 66 || realtimeweathercode== 67 ){
        imageurlselector = "/image/freezing-rain.png";
    }
    else if(realtimeweathercode == 71 || realtimeweathercode== 73 || realtimeweathercode== 75){
        imageurlselector = "/image/snow.png";
    }
    else if(realtimeweathercode == 77 ){
        imageurlselector = "/image/winter.png";
    }
    else if (realtimeweathercode == 80 || realtimeweathercode==81 || realtimeweathercode==82){
        imageurlselector = "/image/shower.png";
    }
    else if(realtimeweathercode == 85 || realtimeweathercode==86) {
        imageurlselector = "/image/snow-shower.png";
    }
    else if(realtimeweathercode == 95 ){
        imageurlselector = "/image/thunder.png";
    }
    else if(realtimeweathercode == 96 || realtimeweathercode==99){
        imageurlselector= "/image/storm.png";
    }
    else {
        imageurlselector="/image/sun.png";
    }

    const sum = tempforday.reduce((acc,val)=>acc+val,0);
    const avgTemp = sum/tempforday.length;

    const minTemp = Math.min(...tempforday);
    const maxTemp = Math.max(...tempforday);
    const Average = Math.round(avgTemp);

    const precipitationsum = prepiforday.reduce((acc,val)=>acc+val,0);
    const precipitationaverage= precipitationsum/prepiforday.length;




    
    

    
    console.log("Average precipitation:",Math.round(precipitationaverage));
    console.log("Average temperature:", Math.round(avgTemp),"°c");
    console.log("min temperature :",minTemp);
    console.log("max temperature:",maxTemp)


    res.render("index.ejs",{
        placename:place,
        temperaTure:Average+"°c",
        minTemp:minTemp+"°c Min",
        maxTemp:maxTemp+"°c Max",
        tempnow:realtimetemp+"°c Now",
        isdaycheck:isdaycheck,
        realtimeprecipetation:realtimeprecipetation,
        imageurl:imageurlselector,
        countryname:countryname,
        statename:state,


    });
} catch(error){
    res.status(404).send(error.message);
}

});

app.listen(port,()=>{
    console.log(`App is running on port:${port}`);

});